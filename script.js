document.addEventListener('DOMContentLoaded', () => {
	const passwordEl = document.getElementById('password');
	const lengthEl = document.getElementById('length');
	const lengthValue = document.getElementById('length-value');
	const uppercaseEl = document.getElementById('uppercase');
	const lowercaseEl = document.getElementById('lowercase');
	const numbersEl = document.getElementById('numbers');
	const symbolsEl = document.getElementById('symbols');
	const generateBtn = document.getElementById('generate-btn');
	const copyBtn = document.getElementById('copy-btn');
	const strengthBar = document.getElementById('strength-bar');
	const strengthLabel = document.getElementById('strength-label');
	const srStatus = document.getElementById('sr-status');

	const LOWER = 'abcdefghijklmnopqrstuvwxyz';
	const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
	const NUMS = '0123456789';
	const SYMS = '!@#$%^&*()_+[]{}|;:,.<>/?`~';

	function updateLengthDisplay() {
		lengthValue.textContent = lengthEl.value;
	}

	function getSelectedSets() {
		const sets = [];
		if (lowercaseEl.checked) sets.push(LOWER);
		if (uppercaseEl.checked) sets.push(UPPER);
		if (numbersEl.checked) sets.push(NUMS);
		if (symbolsEl.checked) sets.push(SYMS);
		return sets;
	}

	function generatePassword() {
		const len = parseInt(lengthEl.value, 10);
		const sets = getSelectedSets();
		if (sets.length === 0) {
			passwordEl.value = '';
			strengthLabel.textContent = 'Select options';
			strengthBar.style.width = '0%';
			return;
		}

		// Ensure at least one character from each selected set
		const guaranteed = [];
		sets.forEach(set => {
			guaranteed.push(set[Math.floor(Math.random() * set.length)]);
		});

		const all = sets.join('');
		const remaining = len - guaranteed.length;
		const result = guaranteed.slice();
		for (let i = 0; i < remaining; i++) {
			result.push(all[Math.floor(Math.random() * all.length)]);
		}

		// Shuffle
		for (let i = result.length - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1));
			[result[i], result[j]] = [result[j], result[i]];
		}

		passwordEl.value = result.join('');
		updateStrength();
		if (srStatus) srStatus.textContent = 'New password generated';
	}

	function updateStrength() {
		const len = parseInt(lengthEl.value, 10);
		let score = 0;
		if (len >= 8) score++;
		if (len >= 12) score++;
		if (lowercaseEl.checked) score++;
		if (uppercaseEl.checked) score++;
		if (numbersEl.checked) score++;
		if (symbolsEl.checked) score++;

		let label = 'Weak';
		let pct = 20;
		let color = getComputedStyle(document.documentElement).getPropertyValue('--weak-color') || '#fc8181';

		if (score <= 2) {
			label = 'Weak'; pct = 25; color = getComputedStyle(document.documentElement).getPropertyValue('--weak-color');
		} else if (score <= 4) {
			label = 'Medium'; pct = 60; color = getComputedStyle(document.documentElement).getPropertyValue('--medium-color');
		} else {
			label = 'Strong'; pct = 100; color = getComputedStyle(document.documentElement).getPropertyValue('--strong-color');
		}

		strengthLabel.textContent = label;
		strengthBar.style.width = pct + '%';
		strengthBar.style.background = color.trim();
	}

	copyBtn.addEventListener('click', async () => {
		const val = passwordEl.value;
		if (!val) {
			if (srStatus) srStatus.textContent = 'Nothing to copy';
			return;
		}
		try {
			await navigator.clipboard.writeText(val);
			if (srStatus) srStatus.textContent = 'Password copied to clipboard';
			// visual feedback: toggle the inner icon to a check briefly
			const icon = copyBtn.querySelector('i');
			if (icon) {
				const prev = icon.className;
				icon.className = 'fas fa-check';
				setTimeout(() => { icon.className = prev; }, 1400);
			}
		} catch (e) {
			if (srStatus) srStatus.textContent = 'Copy failed';
			alert('Copy failed. Select the password and press Ctrl+C');
		}
	});

	lengthEl.addEventListener('input', () => { updateLengthDisplay(); generatePassword(); });
	[uppercaseEl, lowercaseEl, numbersEl, symbolsEl].forEach(ch => ch.addEventListener('change', generatePassword));
	generateBtn.addEventListener('click', generatePassword);

	// init
	updateLengthDisplay();
	generatePassword();
});
