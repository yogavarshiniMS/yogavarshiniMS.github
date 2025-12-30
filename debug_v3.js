window.addEventListener('load', () => {
    setTimeout(() => {
        // Check for highlighting on "robotitis"
        // Finds all highlighted spans
        const highlights = document.querySelectorAll('.medical-term-highlight');
        let foundRobotitis = false;
        let foundCodingosis = false;

        highlights.forEach(span => {
            if (span.textContent.toLowerCase() === 'robotitis') foundRobotitis = true;
            if (span.textContent.toLowerCase() === 'codingosis') foundCodingosis = true;
        });

        const statusDiv = document.getElementById('status');
        if (foundRobotitis && foundCodingosis) {
            statusDiv.innerHTML = '<div id="result">SUCCESS: Heuristics Verified</div>';
        } else {
            statusDiv.innerHTML = `<div id="result">FAIL: Missing Heuristics (Robotitis: ${foundRobotitis}, Codingosis: ${foundCodingosis})</div>`;
        }
    }, 1000);
});
