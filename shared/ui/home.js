function addItem(list, content) {
  const li = document.createElement('li');
  li.append(content);
  list.append(li);
}

async function showGames() {
  const list = document.getElementById('game-list');
  try {
    const response = await fetch('games.json');
    if (!response.ok) throw new Error(response.status);
    const games = await response.json();
    list.textContent = '';
    if (games.length === 0) addItem(list, 'The first game is on its way.');
    for (const game of games) {
      const link = document.createElement('a');
      link.href = game.path;
      link.textContent = game.title;
      addItem(list, link);
    }
  } catch {
    list.textContent = '';
    addItem(list, 'Games could not load. Refresh the page to try again.');
  }
}

function storageWorks() {
  try {
    localStorage.setItem('test', '1');
    localStorage.removeItem('test');
    return true;
  } catch {
    return false;
  }
}

function showDeviceCheck() {
  const list = document.getElementById('device-check');
  const yesNo = (value) => (value ? 'yes' : 'no');
  addItem(list, `Screen: ${window.innerWidth} × ${window.innerHeight}`);
  addItem(list, `Touch screen: ${yesNo(navigator.maxTouchPoints > 0)}`);
  addItem(list, `Canvas: ${yesNo(document.createElement('canvas').getContext('2d'))}`);
  addItem(list, `Can save scores: ${yesNo(storageWorks())}`);
}

let taps = 0;
document.getElementById('tap-test').addEventListener('click', () => {
  taps += 1;
  document.getElementById('tap-result').textContent = `Input works. Count: ${taps}`;
});

showDeviceCheck();
showGames();
