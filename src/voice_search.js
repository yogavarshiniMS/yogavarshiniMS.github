document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');
    const micBtn = document.getElementById('micBtnLarge');
    const statusText = document.getElementById('statusText');
    const resultContainer = document.getElementById('resultContainer');
    const resultImageContainer = document.getElementById('resultImageContainer');
    const resultImage = document.getElementById('resultImage');
    const termDisplay = document.getElementById('termDisplay');
    const definitionDisplay = document.getElementById('definitionDisplay');
    const audioBtn = document.getElementById('audioBtn');

    // Image Fetch Logic (Duplicated for independence)
    async function fetchImageInPage(term, retry = true) {
        try {
            resultImageContainer.classList.add('hidden');
            const response = await fetch(`https://en.wikipedia.org/w/api.php?action=query&titles=${term}&prop=pageimages&format=json&pithumbsize=400&origin=*`);
            const data = await response.json();
            const pages = data.query.pages;
            const pageId = Object.keys(pages)[0];
            if (pageId !== "-1" && pages[pageId].thumbnail) {
                resultImage.src = pages[pageId].thumbnail.source;
                resultImageContainer.classList.remove('hidden');
                return true;
            } else if (retry) {
                await fetchImageInPage(`${term} (medicine)`, false) || await fetchImageInPage(`${term} (anatomy)`, false);
            }
        } catch (e) { console.log(e); }
    }

    async function performSearch() {
        const term = searchInput.value.trim().toLowerCase();
        if (!term) return;

        resultContainer.classList.remove('hidden');
        resultContainer.style.opacity = '0.5';
        definitionDisplay.textContent = "Searching...";
        termDisplay.textContent = term;
        resultImageContainer.classList.add('hidden');

        fetchImageInPage(term);

        // Access global from definitions.js
        if (typeof coreMedicalDefinitions !== 'undefined' && coreMedicalDefinitions[term]) {
            definitionDisplay.textContent = coreMedicalDefinitions[term];
            resultContainer.style.opacity = '1';
            audioBtn.onclick = () => { const u = new SpeechSynthesisUtterance(term); window.speechSynthesis.speak(u); };
            return;
        }

        try {
            const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${term}`);
            if (!response.ok) throw new Error('Not found');
            const data = await response.json();
            // Scan all entries, not just the first one
            let medicalMeaning = null;
            let nounMeaning = null;
            let anyMeaning = null;

            // Priority keywords for medical context
            const medicalKeywords = ['medicine', 'disease', 'anatomy', 'body', 'organ', 'symptom', 'health', 'physiology', 'pathology'];

            for (const entry of data) {
                for (const meaning of entry.meanings) {
                    if (meaning.partOfSpeech === 'noun') {
                        // Check if ANY definition in this meaning contains a medical keyword
                        const isMedical = meaning.definitions.some(d => {
                            const defText = d.definition.toLowerCase();
                            return medicalKeywords.some(keyword => defText.includes(keyword));
                        });

                        if (isMedical && !medicalMeaning) {
                            medicalMeaning = meaning;
                        }
                        if (!nounMeaning) {
                            nounMeaning = meaning;
                        }
                    } else if (!anyMeaning) {
                        anyMeaning = meaning; // Fallback to verb/adj if no noun found
                    }
                }
            }

            if (medicalMeaning) def = medicalMeaning.definitions[0].definition;
            else if (nounMeaning) def = nounMeaning.definitions[0].definition;
            else if (anyMeaning && anyMeaning.definitions.length > 0) def = anyMeaning.definitions[0].definition;

            definitionDisplay.textContent = def;
            audioBtn.onclick = () => { const u = new SpeechSynthesisUtterance(term); window.speechSynthesis.speak(u); };
        } catch (err) {
            definitionDisplay.textContent = "Definition not found.";
        } finally {
            resultContainer.style.opacity = '1';
        }
    }

    searchBtn.addEventListener('click', performSearch);
    searchInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') performSearch(); });

    // Speech Logic
    let recognition;
    if ('webkitSpeechRecognition' in window) {
        recognition = new webkitSpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';

        recognition.onstart = () => {
            micBtn.classList.add('listening');
            statusText.textContent = "Listening...";
        };

        recognition.onend = () => {
            micBtn.classList.remove('listening');
            statusText.textContent = "Processing...";
        };

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            searchInput.value = transcript.replace(/\.$/, ""); // clear trailing dot
            performSearch();
            statusText.textContent = "Click microphone to speak again";
        };

        recognition.onerror = (e) => {
            statusText.textContent = "Error: " + e.error;
            micBtn.classList.remove('listening');
        }

        micBtn.addEventListener('click', () => {
            recognition.start();
        });

        // Auto-start
        setTimeout(() => recognition.start(), 800);
    } else {
        statusText.textContent = "Browser does not support Voice API.";
    }
});
