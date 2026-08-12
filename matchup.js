class Matchup extends HTMLElement {
    connectedCallback() {
        this.innerHTML = `
        <div>
            <button type="button" class="team">Team 1</button>
            <button type="button">Draw</button>
            <button type="button" class="team">Team 2</button>
        </div>
      `;

        this.querySelectorAll('button').forEach(function(button) {
            button.addEventListener('click', function() {
                makePick(button);
            });
        });
    }
}

customElements.define('matchup-row', Matchup)
