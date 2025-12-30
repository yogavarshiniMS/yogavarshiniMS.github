document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');
    const micBtn = document.getElementById('micBtn');
    const resultContainer = document.getElementById('resultContainer');
    const resultImageContainer = document.getElementById('resultImageContainer');
    const resultImage = document.getElementById('resultImage');
    const emptyState = document.getElementById('emptyState');
    const termDisplay = document.getElementById('termDisplay');
    const definitionDisplay = document.getElementById('definitionDisplay');
    const audioBtn = document.getElementById('audioBtn');

    // VOICE SEARCH: Open separate tab
    if (micBtn) {
        micBtn.addEventListener('click', () => {
            chrome.tabs.create({ url: 'src/voice_search.html' });
        });
    }

    // Image Fetcher for Popup with Retry
    async function fetchImageForPopup(term, retry = true) {
        if (!resultImageContainer) return;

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
                // Retry with suffixes
                await fetchImageForPopup(`${term} (medicine)`, false) || await fetchImageForPopup(`${term} (anatomy)`, false);
            }
        } catch (e) {
            console.log("Popup Image fetch failed", e);
        }
    }

    async function performSearch() {
        const term = searchInput.value.trim().toLowerCase();
        if (!term) return;

        if (emptyState) emptyState.style.display = 'none';
        resultContainer.classList.remove('hidden');
        resultContainer.style.opacity = '0.5';
        if (resultImageContainer) resultImageContainer.classList.add('hidden');

        definitionDisplay.textContent = "Searching...";
        termDisplay.textContent = term;

        fetchImageForPopup(term);

        // 1. CHECK LOCAL FIRST (Global variable from definitions.js)
        if (typeof coreMedicalDefinitions !== 'undefined' && coreMedicalDefinitions[term]) {
            definitionDisplay.textContent = coreMedicalDefinitions[term];
            resultContainer.style.opacity = '1';

            audioBtn.onclick = () => {
                const utterance = new SpeechSynthesisUtterance(term);
                window.speechSynthesis.speak(utterance);
            };
            return;
        }

        // 2. CHECK API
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

            audioBtn.onclick = () => {
                const utterance = new SpeechSynthesisUtterance(term);
                window.speechSynthesis.speak(utterance);
            };

        } catch (err) {
            definitionDisplay.textContent = "Word not found in medical dictionary.";
        } finally {
            resultContainer.style.opacity = '1';
        }
    }

    if (searchBtn) searchBtn.addEventListener('click', performSearch);
    if (searchInput) searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') performSearch();
    });

    const toggle = document.getElementById('toggleExtension');
    if (toggle) {
        toggle.addEventListener('change', () => {
            console.log("Extension enabled:", toggle.checked);
        });
    }
});
