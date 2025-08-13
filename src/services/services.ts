export const localStorageSessionCountKey = 'SESSION_tracker';
export const imageMap: Map<number, string> = new Map([
  [1, 'top_left.png'],
  [2, 'top_right.png'],
  [3, 'center.png'],
  [4, 'bottom_left.png'],
  [5, 'bottom.png'],
  [6, 'center_right.png'],
]);
export const imagPositionMap: Map<number, string> = new Map([
  [1, 'right_bottom'],
  [2, 'left_bottom'],
  [3, 'right_bottom'],
  [4, 'right_bottom'],
  [5, 'left_bottom'],
  [6, 'left_bottom'],
]);
export const buffer = 20;
export interface localStorageObject {
  index: number;
  id: string;
  svgTop: number;
  svgLeft: number;
  hasAllNeighbours: boolean;
  lastPulse: Date;
}
export interface sessionTracker {
  index: number;
  id: string;
}
export const getLocalStorage = (key: string): string | null => {
  return localStorage.getItem(key);
};
export const setLocalStorage = (key: string, value: string): void => {
  localStorage.setItem(key, value);
};
export const removeLocalStorage = (key: string): void => {
  localStorage.removeItem(key);
};
export const clearLocalStorage = (): void => {
  localStorage.clear();
};

export const addSessionIdToTracker = (sessionId: string): void => {
  const currentSessions = getLocalStorage(localStorageSessionCountKey) ?? '[]';
  const parsedCurrentSessions: sessionTracker[] = JSON.parse(currentSessions);
  let index = 0;
  // Check for gaps
  for (let currentIndex = 1; currentIndex < imageMap.size + 1; currentIndex++) {
    if (
      !parsedCurrentSessions.some(
        (x: sessionTracker) => x.index === currentIndex,
      )
    ) {
      index = currentIndex;
      parsedCurrentSessions.push({ id: sessionId, index: currentIndex });
      break;
    }
  }
  setLocalStorage(
    localStorageSessionCountKey,
    JSON.stringify(parsedCurrentSessions),
  );
  const obj: localStorageObject = {
    id: sessionId,
    index: index,
    hasAllNeighbours: false,
    svgLeft: 0,
    svgTop: 0,
    lastPulse: new Date(),
  };
  setLocalStorage(sessionId, JSON.stringify(obj));
};

export const updateCurrentPosition = (sessionId: string): void => {
  const currentSession = getLocalStorage(sessionId) ?? '{}';
  const parsedCurrentSession: localStorageObject = JSON.parse(currentSession);
  const imageElement = document.getElementById('image');
  if (parsedCurrentSession && imageElement) {
    const { top, left } = imageElement.getBoundingClientRect();
    parsedCurrentSession.svgLeft = left + window.screenLeft;
    parsedCurrentSession.svgTop = top + window.screenTop;
    parsedCurrentSession.lastPulse = new Date();
    setLocalStorage(sessionId, JSON.stringify(parsedCurrentSession));
  }

  // Check others pulse, it it's longer than 5s, remove them
  const currentSessions = getLocalStorage(localStorageSessionCountKey) ?? '[]';
  const parsedCurrentSessions: sessionTracker[] = JSON.parse(currentSessions);
  for (const session of parsedCurrentSessions) {
    const parsedSession: localStorageObject = JSON.parse(
      getLocalStorage(session.id) ?? '{}',
    );

    if (
      new Date(parsedSession.lastPulse).getTime() - new Date().getTime() >
      5000
    ) {
      removeSessionIdToTracker(parsedSession.id);
    }
  }
};
export const getImageNumber = (imageNumber: number): localStorageObject => {
  const currentSessions = getLocalStorage(localStorageSessionCountKey) ?? '[]';
  const parsedCurrentSessions: sessionTracker[] = JSON.parse(currentSessions);
  const currentSession = parsedCurrentSessions.find(
    (x: sessionTracker) => x.index === imageNumber,
  );
  if (currentSession) {
    return JSON.parse(getLocalStorage(currentSession.id) ?? '{}');
  }
  throw 'oops';
};

export const checkIfNeighbours = (sessionId: string): void => {
  const currentSessions = getLocalStorage(localStorageSessionCountKey) ?? '[]';
  const parsedCurrentSessions: sessionTracker[] = JSON.parse(currentSessions);
  const currentSessionString = getLocalStorage(sessionId) ?? '{}';
  const currentSession: localStorageObject = JSON.parse(currentSessionString);
  const imageElement = document.getElementById('image');
  const imageWidth = imageElement?.clientWidth ?? 0;
  const imageHeight = imageElement?.clientHeight ?? 0;
  if (currentSession?.index === 1) {
    let hasAllNeighbours =
      parsedCurrentSessions.map((x) => x.index).includes(2) &&
      parsedCurrentSessions.map((x) => x.index).includes(3) &&
      parsedCurrentSessions.map((x) => x.index).includes(4);
    if (hasAllNeighbours) {
      const image2 = getImageNumber(2);
      if (
        !(
          image2.svgLeft > currentSession.svgLeft + imageWidth - buffer &&
          image2.svgLeft < currentSession.svgLeft + imageWidth + buffer &&
          image2.svgTop > currentSession.svgTop - buffer &&
          image2.svgTop < currentSession.svgTop + buffer
        )
      ) {
        hasAllNeighbours = false;
      }
      const image3 = getImageNumber(3);
      if (
        !(
          image3.svgLeft > currentSession.svgLeft + 42 - buffer &&
          image3.svgLeft < currentSession.svgLeft + 42 + buffer &&
          image3.svgTop > currentSession.svgTop + 81 - buffer &&
          image3.svgTop < currentSession.svgTop + 81 + imageHeight + buffer
        )
      ) {
        hasAllNeighbours = false;
      }
      const image4 = getImageNumber(4);
      if (
        !(
          image4.svgLeft > currentSession.svgLeft - buffer &&
          image4.svgLeft < currentSession.svgLeft + buffer &&
          image4.svgTop > currentSession.svgTop + imageHeight - buffer &&
          image4.svgTop < currentSession.svgTop + imageHeight + buffer
        )
      ) {
        hasAllNeighbours = false;
      }
      currentSession.hasAllNeighbours = hasAllNeighbours;
    }
  }
  if (currentSession?.index === 2) {
    let hasAllNeighbours =
      parsedCurrentSessions.map((x) => x.index).includes(1) &&
      parsedCurrentSessions.map((x) => x.index).includes(6);
    if (hasAllNeighbours) {
      const image1 = getImageNumber(1);
      if (
        !(
          image1.svgLeft > currentSession.svgLeft - 125 - buffer &&
          image1.svgLeft < currentSession.svgLeft - 125 + buffer &&
          image1.svgTop > currentSession.svgTop - buffer &&
          image1.svgTop < currentSession.svgTop + buffer
        )
      ) {
        hasAllNeighbours = false;
      }
      const image6 = getImageNumber(6);
      if (
        !(
          image6.svgLeft > currentSession.svgLeft - buffer &&
          image6.svgLeft < currentSession.svgLeft + buffer &&
          image6.svgTop > currentSession.svgTop + imageHeight - buffer &&
          image6.svgTop <
            currentSession.svgTop + imageHeight + imageHeight + buffer
        )
      ) {
        hasAllNeighbours = false;
      }
    }
    currentSession.hasAllNeighbours = hasAllNeighbours;
  }
  if (currentSession?.index === 3) {
    let hasAllNeighbours = parsedCurrentSessions
      .map((x) => x.index)
      .includes(1);
    if (hasAllNeighbours) {
      const image1 = getImageNumber(1);
      if (
        !(
          image1.svgLeft > currentSession.svgLeft - 49 - buffer &&
          image1.svgLeft < currentSession.svgLeft - 49 + buffer &&
          image1.svgTop > currentSession.svgTop - 70 - buffer &&
          image1.svgTop < currentSession.svgTop - 70 + buffer
        )
      ) {
        hasAllNeighbours = false;
      }

      currentSession.hasAllNeighbours = hasAllNeighbours;
    }
  }
  if (currentSession?.index === 4) {
    let hasAllNeighbours = parsedCurrentSessions
      .map((x) => x.index)
      .includes(1);
    if (hasAllNeighbours) {
      const image1 = getImageNumber(1);
      if (
        !(
          image1.svgLeft > currentSession.svgLeft - buffer &&
          image1.svgLeft < currentSession.svgLeft + buffer &&
          image1.svgTop > currentSession.svgTop - 82 - buffer &&
          image1.svgTop < currentSession.svgTop - 82 + buffer
        )
      ) {
        hasAllNeighbours = false;
      }

      currentSession.hasAllNeighbours = hasAllNeighbours;
    }
  }
  if (currentSession?.index === 5) {
    let hasAllNeighbours = parsedCurrentSessions
      .map((x) => x.index)
      .includes(3);
    if (hasAllNeighbours) {
      const image3 = getImageNumber(3);
      if (
        !(
          image3.svgLeft > currentSession.svgLeft - buffer &&
          image3.svgLeft < currentSession.svgLeft + buffer &&
          image3.svgTop > currentSession.svgTop - 97 - buffer &&
          image3.svgTop < currentSession.svgTop - 97 + buffer
        )
      ) {
        hasAllNeighbours = false;
      }

      currentSession.hasAllNeighbours = hasAllNeighbours;
    }
  }
  if (currentSession?.index === 6) {
    let hasAllNeighbours = parsedCurrentSessions
      .map((x) => x.index)
      .includes(2);
    if (hasAllNeighbours) {
      const image2 = getImageNumber(2);
      if (
        !(
          image2.svgLeft > currentSession.svgLeft - buffer &&
          image2.svgLeft < currentSession.svgLeft + buffer &&
          image2.svgTop > currentSession.svgTop - 92 - buffer &&
          image2.svgTop < currentSession.svgTop - 92 + buffer
        )
      ) {
        hasAllNeighbours = false;
      }

      currentSession.hasAllNeighbours = hasAllNeighbours;
    }
  }
  setLocalStorage(sessionId, JSON.stringify(currentSession));
  return;
};

export const checkIfSolved = (sessionId: string): void => {
  const currentSessions = getLocalStorage(sessionId) ?? '{}';
  const parsedCurrentSession: localStorageObject = JSON.parse(currentSessions);
  let solved = false;
  if (parsedCurrentSession.index === 1) {
    const currentSessions =
      getLocalStorage(localStorageSessionCountKey) ?? '[]';
    const parsedCurrentSessions: sessionTracker[] = JSON.parse(currentSessions);
    solved = parsedCurrentSessions.length === imageMap.size;
    for (let session of parsedCurrentSessions) {
      const toBeTestedSession = getLocalStorage(session.id) ?? '{}';
      const parsedToBeTestedSession: localStorageObject =
        JSON.parse(toBeTestedSession);
      solved = solved && parsedToBeTestedSession.hasAllNeighbours;
    }
  }
  if (solved) {
    setLocalStorage('Solved', 'true');
  }
};
export const getSolved = (): boolean => {
  return getLocalStorage('Solved') === 'true';
};

export const removeSessionIdToTracker = (sessiondId: string): void => {
  const currentSessions = getLocalStorage(localStorageSessionCountKey) ?? '[]';
  let parsedCurrentSessions: localStorageObject[] = JSON.parse(currentSessions);
  parsedCurrentSessions = parsedCurrentSessions.filter(
    (x) => x.id !== sessiondId,
  );
  setLocalStorage(
    localStorageSessionCountKey,
    JSON.stringify(parsedCurrentSessions),
  );
  removeLocalStorage(sessiondId);
};

export const sessionNumberToImagePart = (
  sessonId: string,
): string | undefined => {
  const currentSessions = getLocalStorage(localStorageSessionCountKey) ?? '[]';
  let parsedCurrentSessions: localStorageObject[] = JSON.parse(currentSessions);
  const currentSession = parsedCurrentSessions.find((x) => x.id === sessonId);
  if (currentSession) {
    const imageUrl = imageMap.get(currentSession.index);
    if (imageUrl) {
      return '../assets/' + imageUrl;
    }
  }
  return undefined;
};

export const sessionNumberToImagePositionPart = (
  sessonId: string,
): string | undefined => {
  const currentSessions = getLocalStorage(localStorageSessionCountKey) ?? '[]';
  let parsedCurrentSessions: localStorageObject[] = JSON.parse(currentSessions);
  const currentSessionNumber = parsedCurrentSessions.find(
    (x) => x.id === sessonId,
  );
  if (currentSessionNumber) {
    return imagPositionMap.get(currentSessionNumber.index);
  }
  return undefined;
};

export const makeid = (length: number) => {
  let result = '';
  const characters =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const charactersLength = characters.length;
  let counter = 0;
  while (counter < length) {
    result += characters.charAt(Math.floor(Math.random() * charactersLength));
    counter += 1;
  }
  return result;
};
