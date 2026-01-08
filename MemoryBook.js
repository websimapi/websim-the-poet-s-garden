export class MemoryBook {
    constructor() {
        this.isOpen = false;
        this.entries = [];
        this.container = document.getElementById('memory-book-container');
        this.content = document.getElementById('memory-content');
        this.toggleBtn = document.getElementById('memory-tab');
        
        this.toggleBtn.addEventListener('click', () => this.toggle());
        
        // Record the beginning
        this.addEntry('INIT', { time: new Date().toLocaleTimeString() });
    }

    toggle() {
        this.isOpen = !this.isOpen;
        if (this.isOpen) {
            this.container.classList.add('open');
            this.toggleBtn.textContent = "Close Chronicle";
        } else {
            this.container.classList.remove('open');
            this.toggleBtn.textContent = "Thy Journey's Tale";
        }
    }

    addEntry(type, data) {
        let stanza = "";
        
        if (type === 'INIT') {
            stanza = `Upon the hour when ${data.time}, thou first surveyed
The garden's golden gate with wondering eye,
And chose to walk the digital path whereby
The silence of the code was gently played.`;
        } else if (type === 'PLANT') {
            stanza = `Next ventured thou unto the fertile ground,
Where planting deep a seed of code and thought,
A verse entitled "${data.title}" was wrought,
And in the garden new delight was found.`;
        } else if (type === 'READ') {
            stanza = `Then paused thou by a flower tall and fair,
To read the words that nature's spirit spoke,
And as the lines of "${data.title}" awoke,
A quiet wisdom filled the open air.`;
        }

        if (stanza) {
            this.renderStanza(stanza);
        }
    }

    renderStanza(text) {
        const p = document.createElement('p');
        p.className = 'stanza';
        p.innerText = text;
        this.content.appendChild(p);
        
        // Auto scroll to bottom
        this.content.scrollTop = this.content.scrollHeight;
    }
}