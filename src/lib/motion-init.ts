export const MOTION_KEY = 'motion';

/** Runs in <head> before the first paint, so a visitor who stopped the animations does not see them start. */
export const motionInitScript = `try{if(localStorage.getItem('${MOTION_KEY}')==='off')document.documentElement.classList.add('motion-off')}catch(e){}`;
