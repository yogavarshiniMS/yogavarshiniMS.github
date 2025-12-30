// Initial check
if (typeof medicalTermsList === 'undefined') console.log("Terms list missing");

function highlightTerms() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    const nodes = [];
    while (walker.nextNode()) {
        const parentTag = walker.currentNode.parentElement.tagName;
        const parentClass = walker.currentNode.parentElement.className;
        if (['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'BUTTON', 'A', 'NOSCRIPT', 'IFRAME'].includes(parentTag) ||
            (typeof parentClass === 'string' && parentClass.includes('medical-glossary'))) {
            continue;
        }
        nodes.push(walker.currentNode);
    }

    let termsRegexStr = "";
    if (typeof medicalTermsList !== 'undefined') {
        termsRegexStr = `\\b(${medicalTermsList.join('|')})\\b`;
    }

    // Suffixes
    const suffixes = ["itis", "osis", "ectomy", "otomy", "pathy", "algia", "cele", "centesis", "cidal", "clasis", "cyte", "desis", "dynia", "ectasis", "emia", "esthesia", "iasis", "iatry", "lepsy", "lysis", "malacia", "mania", "megaly", "oid", "oma", "opia", "opsy", "orexia", "orthopedics", "ostomy", "paresis", "penia", "phagia", "phasia", "philia", "phobia", "plasia", "plasty", "plegia", "pnea", "poiesis", "ptosis", "rrhage", "rrhaphy", "rrhea", "sarcoma", "sclerosis", "trophy", "uria"];
    const suffixRegexStr = `\\b[a-zA-Z]{3,}(${suffixes.join('|')})\\b`;

    let finalRegex;
    if (termsRegexStr) {
        // Dynamically get keys from the global coreMedicalDefinitions if available
        let coreKeys = "";
        if (typeof coreMedicalDefinitions !== 'undefined') {
            coreKeys = "|" + Object.keys(coreMedicalDefinitions).join('|');
        }
        finalRegex = new RegExp(`(${termsRegexStr}${coreKeys})|(${suffixRegexStr})`, 'gi');
    } else {
        finalRegex = new RegExp(suffixRegexStr, 'gi');
    }

    nodes.forEach(node => {
        // ... (standard highlighting logic same as before) ...
        const text = node.nodeValue;
        if (!text.trim()) return;
        if (finalRegex.test(text)) {
            const fragment = document.createDocumentFragment();
            let lastIndex = 0;
            let match;
            finalRegex.lastIndex = 0;
            while ((match = finalRegex.exec(text)) !== null) {
                const matchText = match[0];
                const matchIndex = match.index;
                fragment.appendChild(document.createTextNode(text.slice(lastIndex, matchIndex)));
                const span = document.createElement('span');
                span.className = 'medical-term-highlight';
                span.textContent = matchText;
                span.dataset.term = matchText.toLowerCase();
                span.addEventListener('mouseenter', handleMouseEnter);
                span.addEventListener('mouseleave', handleMouseLeave);
                fragment.appendChild(span);
                lastIndex = matchIndex + matchText.length;
            }
            fragment.appendChild(document.createTextNode(text.slice(lastIndex)));
            node.parentNode.replaceChild(fragment, node);
        }
    });
}

// ... Tooltip Logic same ...

let tooltipElement = null;
let currentTerm = null;
let tooltipTimeout = null;

function createTooltip() {
    if (tooltipElement) return;
    tooltipElement = document.createElement('div');
    tooltipElement.className = 'medical-glossary-tooltip';
    tooltipElement.innerHTML = `
    <div class="mg-header">
      <span class="mg-term"></span>
      <button class="mg-speak-btn" title="Pronounce">🔊</button>
    </div>
    <div class="mg-image-container" style="display:none; text-align:center; padding: 10px; border-bottom: 1px solid #eee;">
        <img class="mg-image" src="" alt="" style="max-width: 100%; max-height: 150px; border-radius: 4px;">
    </div>
    <div class="mg-content">Loading...</div>
  `;
    tooltipElement.addEventListener('mouseenter', () => { if (tooltipTimeout) clearTimeout(tooltipTimeout); });
    tooltipElement.addEventListener('mouseleave', () => { hideTooltip(); });
    tooltipElement.querySelector('.mg-speak-btn').addEventListener('click', () => { if (currentTerm) speakTerm(currentTerm); });
    document.body.appendChild(tooltipElement);
}

function handleMouseEnter(e) {
    if (tooltipTimeout) clearTimeout(tooltipTimeout);
    const target = e.target;
    const term = target.dataset.term;
    currentTerm = term;
    createTooltip();

    // Position Logic
    const rect = target.getBoundingClientRect();
    let top = rect.bottom + window.scrollY + 5;
    let left = rect.left + window.scrollX;
    if (left + 300 > window.innerWidth) left = window.innerWidth - 310;
    tooltipElement.style.top = `${top}px`;
    tooltipElement.style.left = `${left}px`;
    tooltipElement.style.display = 'block';

    tooltipElement.querySelector('.mg-term').textContent = term;
    tooltipElement.querySelector('.mg-content').textContent = "Loading definition...";
    tooltipElement.querySelector('.mg-image-container').style.display = 'none';
    tooltipElement.querySelector('.mg-image').src = "";

    fetchDefinition(term);
    fetchImage(term);
}
function handleMouseLeave() { tooltipTimeout = setTimeout(hideTooltip, 300); }
function hideTooltip() { if (tooltipElement) tooltipElement.style.display = 'none'; }

async function fetchImage(term, retry = true) {
    try {
        const response = await fetch(`https://en.wikipedia.org/w/api.php?action=query&titles=${term}&prop=pageimages&format=json&pithumbsize=300&origin=*`);
        const data = await response.json();
        const pages = data.query.pages;
        const pageId = Object.keys(pages)[0];

        if (pageId !== "-1" && pages[pageId].thumbnail) {
            const imageUrl = pages[pageId].thumbnail.source;
            if (tooltipElement) {
                const imgContainer = tooltipElement.querySelector('.mg-image-container');
                const img = tooltipElement.querySelector('.mg-image');
                img.src = imageUrl;
                imgContainer.style.display = 'block';
            }
        } else if (retry) {
            await fetchImage(`${term} (medicine)`, false) || await fetchImage(`${term} (anatomy)`, false);
        }
    } catch (e) { }
}

const definitionCache = {};
async function fetchDefinition(term) {
    if (definitionCache[term]) { displayDefinition(definitionCache[term]); return; }

    // USE GLOBAL DEFINITIONS
    if (typeof coreMedicalDefinitions !== 'undefined' && coreMedicalDefinitions[term]) {
        const localResult = { definition: coreMedicalDefinitions[term], audio: null };
        definitionCache[term] = localResult;
        displayDefinition(localResult);
        return;
    }

    try {
        const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${term}`);
        if (!response.ok) throw new Error('not found');
        const data = await response.json();
        const entry = data[0];
        const meanings = entry.meanings;
        let def = "No definition found.";
        const medicalMeaning = meanings.find(m => m.partOfSpeech === 'noun' && (
            m.definitions[0].definition.toLowerCase().includes('medicine') ||
            m.definitions[0].definition.toLowerCase().includes('disease') ||
            m.definitions[0].definition.toLowerCase().includes('anatomy') ||
            m.definitions[0].definition.toLowerCase().includes('body')
        ));
        const nounMeaning = meanings.find(m => m.partOfSpeech === 'noun');
        const anyMeaning = meanings[0];
        if (medicalMeaning) def = medicalMeaning.definitions[0].definition;
        else if (nounMeaning) def = nounMeaning.definitions[0].definition;
        else if (anyMeaning) def = anyMeaning.definitions[0].definition;
        const result = { definition: def, audio: entry.phonetics.find(p => p.audio)?.audio || null };
        definitionCache[term] = result;
        displayDefinition(result);
    } catch (err) {
        let genericDef = "No detailed definition available.";
        if (term.endsWith('itis')) genericDef = "Inflammation of a specified organ or part.";
        else if (term.endsWith('ectomy')) genericDef = "Surgical removal of a specified part of the body.";
        else if (term.endsWith('ologist')) genericDef = "A specialist in a particular branch of study.";
        displayDefinition({ definition: genericDef });
    }
}
function displayDefinition(data) { if (!tooltipElement) return; tooltipElement.querySelector('.mg-content').textContent = data.definition; }
function speakTerm(term) { const utterance = new SpeechSynthesisUtterance(term); window.speechSynthesis.speak(utterance); }
if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', highlightTerms); } else { setTimeout(highlightTerms, 1000); }
