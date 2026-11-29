/**
 * Dorkify - Core Engine & UI Logic
 * Implements ThoughtStream design system and Google Dorking logic.
 */

// --- Data Catalogs ---
const OPERATORS = [
  // Phrase and logic
  { group: "logic", id: "exact_phrase", operator: "\"...\"", description: "Match exact phrase", requiresValue: true, pattern: "\"{value}\"" },
  { group: "logic", id: "exclude_word", operator: "-", description: "Exclude word", requiresValue: true, pattern: "-{value}" },
  { group: "logic", id: "or_logic", operator: "OR", description: "Match either term", requiresValue: false, pattern: "{value}" },
  { group: "logic", id: "wildcard", operator: "*", description: "Wildcard", requiresValue: false, pattern: "*" },
  
  // Where to look
  { group: "where", id: "site", operator: "site:", description: "Specific domain", requiresValue: true, pattern: "site:{value}" },
  { group: "where", id: "inurl", operator: "inurl:", description: "Word in URL", requiresValue: true, pattern: "inurl:{value}" },
  { group: "where", id: "intitle", operator: "intitle:", description: "Word in title", requiresValue: true, pattern: "intitle:{value}" },
  
  // What kind
  { group: "kind", id: "filetype", operator: "filetype:", description: "File type", requiresValue: true, pattern: "filetype:{value}" },
  
  // When
  { group: "when", id: "after", operator: "after:", description: "After date", requiresValue: true, pattern: "after:{value}" },
  { group: "when", id: "before", operator: "before:", description: "Before date", requiresValue: true, pattern: "before:{value}" }
];

const PRESETS = [
  { id: "lecture_notes", name: "Lecture Notes (PDF)", pattern: "{topic} filetype:pdf", fields: ["topic"] },
  { id: "official_sources", name: "Official Sources (.gov/.edu)", pattern: "{topic} (site:.gov OR site:.edu)", fields: ["topic"] },
  { id: "indexed_pages", name: "Indexed Pages (Own Site)", pattern: "site:{domain}", fields: ["domain"], warning: "Check only domains you own." },
  { id: "exposed_logs", name: "Exposed Logs (Own Site)", pattern: "site:{domain} (filetype:log OR filetype:bak)", fields: ["domain"], warning: "Check only domains you own." }
];

// --- State Management ---
const state = {
  keyword: "",
  exactPhrase: "",
  excludeWords: "",
  activeOperators: {} // { id: value }
};

// --- Core Engine: buildQuery ---
function buildQuery() {
  const parts = [];
  
  // 1. Keyword
  if (state.keyword.trim()) {
    parts.push(state.keyword.trim());
  }

  // 2. Exact Phrase
  if (state.exactPhrase.trim()) {
    parts.push(`"${state.exactPhrase.trim()}"`);
  }

  // 3. Exclude Words
  if (state.excludeWords.trim()) {
    const excludes = state.excludeWords.split(/\s+/).map(w => `-${w}`).join(" ");
    parts.push(excludes);
  }

  // 4. Active Operators
  OPERATORS.forEach(op => {
    if (state.activeOperators[op.id] !== undefined) {
      const val = typeof state.activeOperators[op.id] === 'string' ? state.activeOperators[op.id].trim() : '';
      
      if (op.requiresValue) {
        if (val) {
          parts.push(op.pattern.replace("{value}", val));
        }
      } else {
        // Boolean operators like OR or *
        if (state.activeOperators[op.id]) {
           parts.push(op.pattern);
        }
      }
    }
  });

  const rawQuery = parts.join(" ");
  const isValid = parts.length > 0 && state.keyword.trim().length > 0;
  
  return {
    raw: rawQuery,
    url: isValid ? `https://www.google.com/search?q=${encodeURIComponent(rawQuery)}` : null,
    isValid,
    isEmpty: parts.length === 0
  };
}

// --- UI Rendering ---
const els = {
  keyword: document.getElementById('keyword'),
  exactPhrase: document.getElementById('exact-phrase'),
  excludeWords: document.getElementById('exclude-words'),
  preview: document.getElementById('query-preview'),
  copyBtn: document.getElementById('copy-btn'),
  openBtn: document.getElementById('open-btn'),
  openLink: document.getElementById('open-link'),
  validationMsg: document.getElementById('validation-msg'),
  presetList: document.getElementById('preset-list')
};

// Render Operator Chips grouped by category
function renderOperators() {
  const groups = {
    logic: document.getElementById('chips-logic'),
    where: document.getElementById('chips-where'),
    kind: document.getElementById('chips-kind'),
    when: document.getElementById('chips-when')
  };

  // Clear existing dynamic inputs but keep containers
  Object.values(groups).forEach(el => {
    if(el) el.innerHTML = '';
  });

  OPERATORS.forEach(op => {
    const container = groups[op.group];
    if (!container) return;

    const chip = document.createElement('div');
    chip.className = 'chip';
    if (state.activeOperators[op.id] !== undefined) chip.classList.add('selected');
    chip.textContent = op.operator;
    chip.title = op.description;
    
    chip.onclick = () => {
      if (op.requiresValue) {
        if (state.activeOperators[op.id] !== undefined) {
          delete state.activeOperators[op.id];
        } else {
          state.activeOperators[op.id] = "";
        }
      } else {
        // Toggle boolean
        state.activeOperators[op.id] = !state.activeOperators[op.id];
      }
      updateUI();
    };
    container.appendChild(chip);

    // Value Input if selected and requires value
    if (op.requiresValue && state.activeOperators[op.id] !== undefined) {
      const inputContainer = document.createElement('div');
      inputContainer.className = 'operator-input-container';
      
      const input = document.createElement('input');
      input.type = 'text';
      input.placeholder = op.description;
      input.value = state.activeOperators[op.id];
      input.className = 'operator-input';
      input.oninput = (e) => {
        state.activeOperators[op.id] = e.target.value;
        updateUI();
      };
      inputContainer.appendChild(input);
      container.appendChild(inputContainer);
    }
  });
}

function renderPresets() {
  els.presetList.innerHTML = '';
  PRESETS.forEach(p => {
    const btn = document.createElement('button');
    btn.className = 'preset-btn';
    btn.textContent = p.name;
    btn.onclick = () => applyPreset(p);
    els.presetList.appendChild(btn);
  });
}

function applyPreset(preset) {
  // Reset state
  state.keyword = "";
  state.exactPhrase = "";
  state.excludeWords = "";
  state.activeOperators = {};
  
  let pattern = preset.pattern;
  let missingFields = [];

  // Handle fields via prompt for MVP simplicity
  preset.fields.forEach(field => {
    const val = prompt(`Enter ${field}:`);
    if (val) {
      pattern = pattern.replace(`{${field}}`, val);
      if (field === 'topic') state.keyword = val;
      if (field === 'domain') {
         // Simple parsing for site: operator from pattern
         if (pattern.includes('site:')) {
             state.activeOperators['site'] = val;
         }
      }
    } else {
      missingFields.push(field);
    }
  });

  if (missingFields.length > 0) {
    alert("Preset cancelled: missing values.");
    return;
  }
  
  if (preset.warning) {
    alert(preset.warning);
  }

  updateUI();
}

function updateUI() {
  renderOperators();
  const result = buildQuery();
  
  els.preview.textContent = result.raw || "Start typing to see your query...";
  
  if (result.isValid) {
    els.copyBtn.disabled = false;
    els.openBtn.disabled = false;
    els.openLink.href = result.url;
    els.validationMsg.textContent = "";
  } else {
    els.copyBtn.disabled = true;
    els.openBtn.disabled = true;
    els.openLink.href = "#";
    if (!result.isEmpty && !state.keyword.trim()) {
      els.validationMsg.textContent = "Keyword is required.";
    } else {
      els.validationMsg.textContent = "";
    }
  }
}

// --- Event Listeners ---
els.keyword.oninput = (e) => { state.keyword = e.target.value; updateUI(); };
els.exactPhrase.oninput = (e) => { state.exactPhrase = e.target.value; updateUI(); };
els.excludeWords.oninput = (e) => { state.excludeWords = e.target.value; updateUI(); };

els.copyBtn.onclick = () => {
  const text = els.preview.textContent;
  if (text === "Start typing to see your query...") return;
  
  navigator.clipboard.writeText(text).then(() => {
    const original = els.copyBtn.textContent;
    els.copyBtn.textContent = "Copied!";
    setTimeout(() => els.copyBtn.textContent = original, 2000);
  }).catch(err => {
    console.error('Failed to copy: ', err);
  });
};

// --- Init ---
renderPresets();
updateUI();