export const saveState = (key, state) => {
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch (e) {
    console.error("Could not save state", e);
  }
};

export const loadState = (key) => {
  try {
    const state = localStorage.getItem(key);
    return state ? JSON.parse(state) : undefined;
  } catch (e) {
    console.error("Could not load state", e);
    return undefined;
  }
};