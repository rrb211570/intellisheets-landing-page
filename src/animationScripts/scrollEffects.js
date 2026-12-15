import { revealPrev, revealNext, resetRevealedVideo } from "../components/Body/scenes/Intro/stages/stage1/Stage1";

// scrollEffects.js
const NO_EVENT = 0;
const EVENT_OCCURRED = 1;
let sectionIndex = -1;
const quotesUnpinCleanup = new WeakMap();
const delayedAnimations = new WeakMap();

let animations = [
    {
        sectionID: 'INITIAL_SCENE',
        triggerPos: 70,
        animationElems: {
            intro_stage0__mainMessage: {
                prev: { classesToAdd: [], classesToRemove: ['active'] },
                next: { classesToAdd: ['active'], classesToRemove: [] }
            }
        },
        scriptElems: {}
    },
    {
        sectionID: 'EXAMPLE_DASHBOARDS',
        triggerPos: 305,
        animationElems: {
            intro_stage1__desktopDashboard: {
                prev: { classesToAdd: ['desktopDashboardTransition', 'releaseTop'], classesToRemove: ['reveal', 'fix'] },
                next: { classesToAdd: ['reveal', 'fix'], classesToRemove: ['releaseTop'] }
            },
            intro_stage1__dashboardProgress: {
                prev: { classesToAdd: ['reveal'], classesToRemove: [] },
                next: { classesToAdd: ['reveal'], classesToRemove: [] }
            },
        },
        scriptElems: {
            intro_stage1__desktopDashboard: {
                prev: { functions: [] },
                next: { functions: [resetRevealedVideo] }
            }
        }
    },
    {
        sectionID: 'EXAMPLE_DASHBOARDS',
        triggerPos: 238,
        animationElems: {
            intro_stage1__desktopDashboard: {
                prev: { classesToAdd: ['desktopDashboardTransition'], classesToRemove: [] },
                next: { classesToAdd: [], classesToRemove: ['desktopDashboardTransition'] }
            }
        },
        scriptElems: {
            intro_stage1__desktopDashboard: {
                prev: { functions: [revealPrev] },
                next: { functions: [revealNext] }
            }
        }
    },
    {
        sectionID: 'EXAMPLE_DASHBOARDS',
        triggerPos: 172,
        animationElems: {},
        scriptElems: {
            intro_stage1__desktopDashboard: {
                prev: { functions: [revealPrev] },
                next: { functions: [revealNext] }
            }
        }
    },
    {
        sectionID: 'EXAMPLE_DASHBOARDS',
        triggerPos: 105,
        animationElems: {
            intro_stage1__desktopDashboard: {
                prev: { classesToAdd: ['fix'], classesToRemove: ['releaseBottom'] },
                next: { classesToAdd: ['releaseBottom'], classesToRemove: ['fix'] }
            },
            intro_stage1__dashboardProgress: {
                prev: { classesToAdd: ['reveal'], classesToRemove: [] },
                next: { classesToAdd: [], classesToRemove: ['reveal'] }
            },
        },
        scriptElems: {}
    },
    {
        sectionID: 'PROCESS_SLIDER',
        triggerPos: 105,
        animationElems: {},
        scriptElems: {}
    },
    {
        sectionID: 'QUOTES',
        triggerPos: 210,
        animationElems: {
            cloudsDiv: {
                prev: { classesToAdd: [], classesToRemove: ['fix'] },
                next: { classesToAdd: ['fix'], classesToRemove: [] }
            },
            quotes__box: {
                prev: { classesToAdd: [], classesToRemove: ['fix'] },
                next: { classesToAdd: ['fix'], classesToRemove: [] }
            },
        },
        scriptElems: {}
    },
    {
        sectionID: 'QUOTES',
        triggerPos: 170,
        animationElems: {
            quotes__box: {
                prev: { classesToAdd: [], classesToRemove: ['reveal'] },
                next: { classesToAdd: ['reveal'], classesToRemove: [] }
            },
            boat: {
                delay: 500,
                prev: { classesToAdd: ['boat-reset'], classesToRemove: ['boat-enter'] },
                next: { classesToAdd: ['boat-enter'], classesToRemove: ['boat-reset'] }
            },
            ending__waves: {
                delay: 500,
                prev: { classesToAdd: ['wave-reset'], classesToRemove: ['wave-enter'] },
                next: { classesToAdd: ['wave-enter'], classesToRemove: ['wave-reset'] }
            },
            ending__oceanBackground: {
                delay: 500,
                prev: { classesToAdd: ['wave-reset'], classesToRemove: ['wave-enter'] },
                next: { classesToAdd: ['wave-enter'], classesToRemove: ['wave-reset'] }
            },
        },
        scriptElems: {}
    },
    {
        sectionID: 'QUOTES',
        triggerPos: 45,
        animationElems: {
            quotes__box: {
                prev: { classesToAdd: ['reveal'], classesToRemove: ['exit'] },
                next: { classesToAdd: ['exit'], classesToRemove: ['reveal'] }
            },
        },
        scriptElems: {}
    },
];

function choreograph() {
    //console.log(sectionIndex);
    if (applyPrevTriggers() == NO_EVENT) {
        applyNextTriggers();
    }
}

function applyPrevTriggers() {
    if (sectionIndex > -1) {
        let currentPos = getDistanceOfWindowToEndpoint(sectionIndex);
        let triggerPos = getDistanceOfTriggerToEndpoint(sectionIndex);
        if (triggerPos < currentPos) {
            applyAnimations(sectionIndex, 'prev');
            applyScripts(sectionIndex, 'prev');
            applyPrevTriggers(sectionIndex--);
            return EVENT_OCCURRED;
        }
    }
    return NO_EVENT;
}

function applyNextTriggers() {
    if (sectionIndex < animations.length - 1 && animations.length > 0) {
        let currentPos = getDistanceOfWindowToEndpoint(sectionIndex + 1);
        let triggerPos = getDistanceOfTriggerToEndpoint(sectionIndex + 1);
        //console.log(currentPos + ' ' + triggerPos);
        if (triggerPos > currentPos) {
            applyAnimations(sectionIndex + 1, 'next');
            applyScripts(sectionIndex + 1, 'next');
            applyNextTriggers(sectionIndex++);
            return EVENT_OCCURRED;
        }
    }
    return NO_EVENT;
}

function getDistanceOfWindowToEndpoint(sectionIndex) {
    let endpoint = document.querySelector(`#${animations[sectionIndex].sectionID}`);
    return endpoint.getBoundingClientRect().top;
}

function getDistanceOfTriggerToEndpoint(sectionIndex) {
    let windowHeight = window.innerHeight;
    return animations[sectionIndex].triggerPos * windowHeight / 100;
}

function applyAnimations(sectionIndex, direction) {
    for (let [elemID, classApplications] of Object.entries(animations[sectionIndex].animationElems)) {
        let elem = document.querySelector(`#${elemID}`);
        const { classesToAdd, classesToRemove } = classApplications[direction];
        clearTimeout(delayedAnimations.get(elem));
        delayedAnimations.delete(elem);
        if (classApplications.delay && direction === 'next') {
            delayedAnimations.set(elem, setTimeout(() => {
                delayedAnimations.delete(elem);
                addClassesToElem(elem, classesToAdd);
                removeClassesFromElem(elem, classesToRemove);
            }, classApplications.delay));
            continue;
        }
        if (elemID === 'quotes__box' && (classesToAdd.includes('fix') || classesToRemove.includes('fix'))) {
            transitionQuotesPin(elem, classesToAdd.includes('fix'));
            addClassesToElem(elem, classesToAdd.filter(name => name !== 'fix'));
            removeClassesFromElem(elem, classesToRemove.filter(name => name !== 'fix'));
        } else {
            addClassesToElem(elem, classesToAdd);
            removeClassesFromElem(elem, classesToRemove);
        }
    }
}

function transitionQuotesPin(elem, shouldPin) {
    const currentTop = shouldPin ? elem.getBoundingClientRect().top : null;
    const cleanupUnpin = quotesUnpinCleanup.get(elem);
    if (cleanupUnpin) cleanupUnpin();
    elem.classList.remove('is-positioning', 'is-unpinning', 'is-unpinning-active');

    if (shouldPin) {
        elem.style.removeProperty('--quotes-unpin-offset');
        elem.style.setProperty('--quotes-pin-top', `${currentTop}px`);
        elem.classList.add('fix', 'is-positioning');
        requestAnimationFrame(() => {
            if (!elem.classList.contains('fix') || !elem.classList.contains('is-positioning')) return;
            elem.classList.remove('is-positioning');
            elem.style.removeProperty('--quotes-pin-top');
        });
        return;
    }

    const pinnedTop = elem.getBoundingClientRect().top;
    const previousTransition = elem.style.transition;
    elem.style.transition = 'none';
    elem.classList.remove('fix');
    const flowTop = elem.getBoundingClientRect().top;
    elem.style.transition = previousTransition;
    elem.style.setProperty('--quotes-unpin-offset', `${pinnedTop - flowTop}px`);
    elem.classList.add('is-unpinning');
    requestAnimationFrame(() => {
        if (!elem.classList.contains('is-unpinning')) return;
        requestAnimationFrame(() => {
            if (!elem.classList.contains('is-unpinning')) return;
            elem.classList.remove('is-unpinning');
            elem.classList.add('is-unpinning-active');
            const finishUnpin = (event) => {
                if (event.propertyName !== 'transform') return;
                cleanupUnpin();
            };
            const cleanupUnpin = () => {
                elem.removeEventListener('transitionend', finishUnpin);
                elem.classList.remove('is-unpinning-active');
                elem.style.removeProperty('--quotes-unpin-offset');
                quotesUnpinCleanup.delete(elem);
            };
            quotesUnpinCleanup.set(elem, cleanupUnpin);
            elem.addEventListener('transitionend', finishUnpin);
        });
    });
}

function addClassesToElem(elem, classesToAdd) {
    for (let name of classesToAdd) {
        elem.classList.add(name);
    }
}

function removeClassesFromElem(elem, classesToRemove) {
    for (let name of classesToRemove) {
        elem.classList.remove(name);
    }
}

function applyScripts(sectionIndex, direction) {
    for (let [elemID, functionApplications] of Object.entries(animations[sectionIndex].scriptElems)) {
        callFunctions(elemID, animations[sectionIndex].sectionID, functionApplications[direction].functions);
    }
}

function callFunctions(elemID, endpointID, functions) {
    for (let i = 0; i < functions.length; ++i) {
        //console.log('applying script');
        functions[i](elemID, endpointID);
    }
}

export { choreograph };