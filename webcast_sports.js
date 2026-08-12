const firebaseConfig = {
    apiKey: "AIzaSyBzs5O7t5LHPUhDjZvL-hA4jFE9AUVtvnY",
    authDomain: "thewebcastsports.firebaseapp.com",
    projectId: "thewebcastsports",
    storageBucket: "thewebcastsports.firebasestorage.app",
    messagingSenderId: "26595860384",
    appId: "1:26595860384:web:edf9fc701c600bbba98ec5",
    measurementId: "G-43HKDWFL6W"
};

firebase.initializeApp(firebaseConfig);
var db = firebase.firestore();
var picksDocRef = db.collection("picks").doc("current");
var matchesDocRef = db.collection("matches").doc("current");

function getAllPicks() {
    var picks = {};
    document.querySelectorAll('matchup-row').forEach(function(row) {
        var buttons = row.querySelectorAll('button');
        var pickedIndex = null;
        for (var i = 0; i < buttons.length; i++) {
            if (buttons[i].classList.contains('enabled')) {
                pickedIndex = i;
            }
        }
        picks[row.id] = pickedIndex;
    });
    return picks;
}

function savePicks() {
    picksDocRef.set(getAllPicks()).catch(function(err) {
        console.error("Failed to save picks", err);
    });
}

function loadPicks() {
    picksDocRef.get().then(function(snapshot) {
        if (!snapshot.exists) return;
        var data = snapshot.data();
        Object.keys(data).forEach(function(matchId) {
            var pickedIndex = data[matchId];
            var row = document.getElementById(matchId);
            if (!row || pickedIndex === null || pickedIndex === undefined) return;
            var buttons = row.querySelectorAll('button');
            if (buttons[pickedIndex]) {
                buttons[pickedIndex].classList.add('enabled');
            }
        });
    }).catch(function(err) {
        console.error("Failed to load picks", err);
    });
}

function saveTeams(teamsByMatch) {
    matchesDocRef.set(teamsByMatch).catch(function(err) {
        console.error("Failed to save teams", err);
    });
}

function loadTeams() {
    return matchesDocRef.get().then(function(snapshot) {
        if (!snapshot.exists) return;
        var data = snapshot.data();
        Object.keys(data).forEach(function(matchId) {
            var row = document.getElementById(matchId);
            if (!row) return;
            var div = row.children[0];
            div.children[0].textContent = data[matchId][0];
            div.children[2].textContent = data[matchId][1];
        });
        document.getElementById('dataFile').style.visibility = "hidden";
    }).catch(function(err) {
        console.error("Failed to load teams", err);
    });
}

function makePick(button) {
    var picks = button.parentElement.children
    for (var i = 0; i < picks.length; i++) {
        picks[i].classList.remove("enabled");
    }
    button.classList.add("enabled");
    savePicks();
}

window.onload = function() {
    loadTeams();
    loadPicks();

    document.getElementById('dataFile').addEventListener('change', function() {
        let reader = new FileReader();
        reader.readAsText(this.files[0])
        reader.onload = function() {
            let lines = reader.result.split("\n");
            var teamsByMatch = {};
            for (var i = 1; i < 11; i++) {
                var id = "match_" + i;
                var teams = lines[i-1].split(",")
                var matchup = document.getElementById(id);
                var div = matchup.children[0];
                var btnHomeTeam = div.children[0];
                var btnAwayTeam = div.children[2];
                btnHomeTeam.textContent = teams[0];
                btnAwayTeam.textContent = teams[1];
                teamsByMatch[id] = [teams[0], teams[1]];
            }
            document.getElementById('dataFile').style.visibility = "hidden"
            saveTeams(teamsByMatch);
        }
    });

    document.getElementById('resetPicks').addEventListener('click', function() {
        document.querySelectorAll('.enabled').forEach(function(button) {
            button.classList.remove('enabled');
        });
        savePicks();
    });

    document.getElementById('restartSite').addEventListener('click', function() {
        document.querySelectorAll('matchup-row').forEach(function(row) {
            var div = row.children[0];
            div.children[0].textContent = "Team 1";
            div.children[2].textContent = "Team 2";
        });
        document.querySelectorAll('.enabled').forEach(function(button) {
            button.classList.remove('enabled');
        });
        document.getElementById('dataFile').value = "";
        document.getElementById('dataFile').style.visibility = "visible";
        picksDocRef.delete().catch(function(err) {
            console.error("Failed to clear picks", err);
        });
        matchesDocRef.delete().catch(function(err) {
            console.error("Failed to clear teams", err);
        });
    });
}
