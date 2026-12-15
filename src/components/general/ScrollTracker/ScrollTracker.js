import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import './ScrollTracker.css';

function getScrollProgress() {
    let scrollableHeight = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
    );

    if (scrollableHeight <= 0) return 0;

    return Math.min(window.scrollY / scrollableHeight, 1);
}

function ScrollTracker() {
    let [progress, setProgress] = useState(0);
    let [showCompass, setShowCompass] = useState(false);
    let [hideTrack, setHideTrack] = useState(false);
    let compassImageRef = useRef(null);
    let compassPositionRef = useRef({ left: 0, top: 0 });
    let slideAnimationFrame = useRef(null);
    let slideHasArrived = useRef(false);
    let profileFadeTimeout = useRef(null);

    useEffect(() => {
        let animationFrame = null;
        let previousScrollY = window.scrollY;

        function updateProgress() {
            if (animationFrame !== null) return;

            animationFrame = window.requestAnimationFrame(function () {
                animationFrame = null;
                let currentScrollY = window.scrollY;
                let scrollingUp = currentScrollY < previousScrollY;
                previousScrollY = currentScrollY;
                let nextProgress = getScrollProgress();
                let processDevelopment = document.querySelector('#processDevelopment');
                let contactMessage = document.querySelector('#footer__contactMsg');
                let tracker = document.querySelector('.scrollTracker');
                let compassAnchor = document.querySelector('#slotBelt .compassSlotAnchor:last-child');
                let footerMap = document.querySelector('#footer__map');
                let profileFrame = document.querySelector('#footer__profileFrame');
                let inkFeather = document.querySelector('#inkFeather');
                let trackerRect = tracker?.getBoundingClientRect();
                let footerMapRect = footerMap?.getBoundingClientRect();
                let shouldHideTrack =
                    contactMessage !== null &&
                    contactMessage.getBoundingClientRect().top <= window.innerHeight * 0.6;

                setProgress(nextProgress);
                setHideTrack(shouldHideTrack);
                if (inkFeather) {
                    inkFeather.classList.toggle('inkFeather--bob', shouldHideTrack);
                }

                if (trackerRect) {
                    let trackerPosition = {
                        left: trackerRect.left + trackerRect.width / 2,
                        top: trackerRect.top + nextProgress * trackerRect.height,
                    };
                    let anchorRect = compassAnchor?.getBoundingClientRect();
                    let hasReachedMapBottom =
                        footerMapRect !== null &&
                        footerMapRect !== undefined &&
                        trackerPosition.top >= footerMapRect.bottom;

                    if (
                        !scrollingUp &&
                        footerMapRect &&
                        trackerPosition.top >= footerMapRect.bottom - 30
                    ) {
                        profileFrame?.classList.add('footer__profileFrame--compass-at-slot');
                    }

                    function updateCompassPosition(position) {
                        compassPositionRef.current = position;
                        if (compassImageRef.current) {
                            compassImageRef.current.style.left = `${position.left}px`;
                            compassImageRef.current.style.top = `${position.top}px`;
                        }
                    }

                    if (scrollingUp) {
                        if (profileFadeTimeout.current !== null) {
                            window.clearTimeout(profileFadeTimeout.current);
                            profileFadeTimeout.current = null;
                        }
                        contactMessage?.classList.remove('reveal');
                        profileFrame?.classList.remove(
                            'footer__profileFrame--compass-at-slot',
                            'footer__profileFrame--compass-transitioning'
                        );
                        if (slideAnimationFrame.current !== null) {
                            window.cancelAnimationFrame(slideAnimationFrame.current);
                            slideAnimationFrame.current = null;
                        }
                        slideHasArrived.current = false;
                        updateCompassPosition(trackerPosition);
                    } else if (slideHasArrived.current && anchorRect) {
                        updateCompassPosition({
                            left: anchorRect.left + anchorRect.width / 2,
                            top: anchorRect.top + anchorRect.height / 2 - 1,
                        });
                    } else if (
                        hasReachedMapBottom &&
                        !slideHasArrived.current &&
                        slideAnimationFrame.current === null &&
                        anchorRect
                    ) {
                        profileFadeTimeout.current = window.setTimeout(() => {
                            profileFrame?.classList.add(
                                'footer__profileFrame--compass-transitioning'
                            );
                            profileFadeTimeout.current = null;
                            contactMessage?.classList.add('reveal');
                        }, 500);
                        let startPosition = compassPositionRef.current;
                        let animationStart = null;

                        function animateCompass(timestamp) {
                            if (animationStart === null) animationStart = timestamp;

                            let progress = Math.min((timestamp - animationStart) / 1200, 1);
                            let easedProgress = 1 - Math.pow(1 - progress, 5);
                            let remainingProgress = 1 - easedProgress;
                            let currentAnchorRect = compassAnchor.getBoundingClientRect();
                            let targetPosition = {
                                left: currentAnchorRect.left + currentAnchorRect.width / 2,
                                top: currentAnchorRect.top + currentAnchorRect.height / 2 - 1,
                            };
                            let controlPosition = {
                                left: startPosition.left +
                                    (targetPosition.left - startPosition.left) * 0.2 - 12,
                                top: startPosition.top +
                                    (targetPosition.top - startPosition.top) * 0.2 + 12,
                            };

                            let nextPosition = {
                                left:
                                    remainingProgress * remainingProgress * startPosition.left +
                                    2 * remainingProgress * easedProgress * controlPosition.left +
                                    easedProgress * easedProgress * targetPosition.left,
                                top:
                                    remainingProgress * remainingProgress * startPosition.top +
                                    2 * remainingProgress * easedProgress * controlPosition.top +
                                    easedProgress * easedProgress * targetPosition.top,
                            };
                            compassPositionRef.current = nextPosition;
                            if (compassImageRef.current) {
                                compassImageRef.current.style.left = `${nextPosition.left}px`;
                                compassImageRef.current.style.top = `${nextPosition.top}px`;
                            }

                            if (progress < 1) {
                                slideAnimationFrame.current =
                                    window.requestAnimationFrame(animateCompass);
                            } else {
                                slideAnimationFrame.current = null;
                                slideHasArrived.current = true;
                            }
                        }

                        slideAnimationFrame.current =
                            window.requestAnimationFrame(animateCompass);
                    } else if (
                        !slideHasArrived.current &&
                        slideAnimationFrame.current === null
                    ) {
                        updateCompassPosition(trackerPosition);
                    }

                    if (processDevelopment) {
                        let markerY = trackerPosition.top;
                        setShowCompass(processDevelopment.getBoundingClientRect().bottom <= markerY);
                    }
                }
            });
        }

        updateProgress();
        window.addEventListener('scroll', updateProgress, { passive: true });
        window.addEventListener('resize', updateProgress);

        return function () {
            window.removeEventListener('scroll', updateProgress);
            window.removeEventListener('resize', updateProgress);
            window.cancelAnimationFrame(animationFrame);
            document.querySelector('#footer__profileFrame')?.classList.remove(
                'footer__profileFrame--compass-at-slot',
                'footer__profileFrame--compass-transitioning'
            );
            if (profileFadeTimeout.current !== null) {
                window.clearTimeout(profileFadeTimeout.current);
                profileFadeTimeout.current = null;
            }
            if (slideAnimationFrame.current !== null) {
                window.cancelAnimationFrame(slideAnimationFrame.current);
            }
        };
    }, []);

    return (
        <>
            <div id='scrollTracker' className={`scrollTracker${hideTrack ? ' scrollTracker--hidden-track' : ''}`} data-after-process={showCompass} aria-label='Page scroll progress' role='progressbar' aria-valuemin='0' aria-valuemax='100' aria-valuenow={Math.round(progress * 100)}>
                <div className='scrollTracker__line' />
                <div className="scrollTracker__circle" aria-hidden="true"
                    style={{
                        top: `${progress * 100}%`,
                    }}
                />
            </div>
            {createPortal(
                <img
                    className={`scrollTracker__compass${showCompass ? ' scrollTracker__compass--visible' : ''}`}
                    ref={compassImageRef}
                    src="/compass2.png"
                    alt=""
                    aria-hidden="true"
                />,
                document.body
            )}
        </>
    );
}

export default ScrollTracker;