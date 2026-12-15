import React, { useEffect, useRef } from 'react';
import ProcessSlider from "./components/ProcessSlider";
import './ProcessDevelopment.css'

function ProcessDevelopment() {
    const trackRef = useRef(null);
    const sectionRef = useRef(null);

    useEffect(() => {
        const track = trackRef.current;
        const section = sectionRef.current;
        if (!track || !section) return undefined;

        const updatePinState = () => {
            track.style.setProperty(
                '--process-development-section-height',
                `${section.getBoundingClientRect().height}px`
            );

            const sectionTop = track.getBoundingClientRect().top + window.scrollY;
            const pinEnd = sectionTop + window.innerHeight * 1.6;
            const isPinned = window.scrollY >= sectionTop && window.scrollY < pinEnd;
            const isReleased = window.scrollY >= pinEnd;

            track.classList.toggle('has-pin-space', isPinned || isReleased);
            section.classList.toggle('is-fixed', isPinned);
            section.classList.toggle('is-released', isReleased);
        };

        updatePinState();
        window.addEventListener('scroll', updatePinState, { passive: true });
        window.addEventListener('resize', updatePinState);

        return () => {
            window.removeEventListener('scroll', updatePinState);
            window.removeEventListener('resize', updatePinState);
        };
    }, []);

    return (
        <div className='processDevelopment__track' ref={trackRef}>
            <div id='processDevelopment' ref={sectionRef}>
                <div id='processDevelopment__panel'>
                    <ProcessSlider />
                    <div>
                        <svg id='processDevelopment__waves' className="processDevelopment__waves" xmlns="http://www.w3.org/2000/svg" xmlnsXlink="http://www.w3.org/1999/xlink"
                            viewBox="0 24 150 28" preserveAspectRatio="none" shapeRendering="auto">
                            <defs>
                                <path id="gentle-wave" d="M-160 44c30 0 58-18 88-18s 58 18 88 18 58-18 88-18 58 18 88 18 v44h-352z" />
                            </defs>
                            <g className="parallax">
                                <use xlinkHref="#gentle-wave" x="48" y="0" fill="rgba(255,255,255,0.7" />
                                <use xlinkHref="#gentle-wave" x="48" y="3" fill="rgba(255,255,255,0.5)" />
                                <use xlinkHref="#gentle-wave" x="48" y="5" fill="rgba(255,255,255,0.3)" />
                                <use xlinkHref="#gentle-wave" x="48" y="7" fill="#fff" />
                            </g>
                        </svg>
                    </div>
                </div>
            </div>
        </div>
    );
}
export default ProcessDevelopment;