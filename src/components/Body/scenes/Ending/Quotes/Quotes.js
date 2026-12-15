import React, { useEffect, useRef, useState } from 'react';
import { BulletSlider, SLIDE_FROM_LEFT, SLIDE_FROM_RIGHT } from '../../../../general/BulletSlider/BulletSlider';
import { RoundedArrowButton } from '../../../..';
import './Quotes.css'

const COMPONENT_HEADER = 'quotes__';
const ELEM_ID = 'quotes__quote';

function EmbeddedDocument({ title, src }) {
    const [isHovered, setIsHovered] = useState(false);
    const [isVisible, setIsVisible] = useState(false);
    const [scrollMetrics, setScrollMetrics] = useState({ position: 0, max: 0 });
    const documentBoxRef = useRef(null);
    const iframeRef = useRef(null);
    const removeScrollListenerRef = useRef(null);

    useEffect(() => {
        const documentBox = documentBoxRef.current;
        if (!documentBox) return undefined;

        const observer = new IntersectionObserver(([entry]) => {
            setIsVisible(entry.isIntersecting && entry.intersectionRatio > 0);
        });
        observer.observe(documentBox);

        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (!isHovered || !isVisible) return undefined;

        const root = document.documentElement;
        const body = document.body;
        const previousRootOverflow = root.style.overflow;
        const previousBodyOverflow = body.style.overflow;

        root.style.overflow = 'hidden';
        body.style.overflow = 'hidden';

        return () => {
            root.style.overflow = previousRootOverflow;
            body.style.overflow = previousBodyOverflow;
        };
    }, [isHovered, isVisible]);

    useEffect(() => () => {
        if (removeScrollListenerRef.current) removeScrollListenerRef.current();
    }, []);

    const handleDocumentLoad = (event) => {
        if (removeScrollListenerRef.current) removeScrollListenerRef.current();

        const frameDocument = event.currentTarget.contentDocument;
        const scrollingElement = frameDocument.scrollingElement;
        const scrollbarStyles = frameDocument.createElement('style');
        scrollbarStyles.textContent = `
            html, body {
                scrollbar-width: none !important;
                -ms-overflow-style: none !important;
                overscroll-behavior: contain;
            }
            html::-webkit-scrollbar, body::-webkit-scrollbar {
                display: none !important;
            }
            body.doc-content {
                zoom: 1.0;
                padding: 9pt !important;
            }
            body.doc-content p,
            body.doc-content p span,
            body.doc-content li,
            body.doc-content li span {
                font-size: 10pt !important;
            }
        `;
        frameDocument.head.appendChild(scrollbarStyles);

        const updateScrollMetrics = () => {
            setScrollMetrics({
                position: scrollingElement.scrollTop,
                max: Math.max(0, scrollingElement.scrollHeight - scrollingElement.clientHeight)
            });
        };

        frameDocument.addEventListener('scroll', updateScrollMetrics, true);
        removeScrollListenerRef.current = () => frameDocument.removeEventListener('scroll', updateScrollMetrics, true);
        updateScrollMetrics();
    };

    const handleScrollbarChange = (event) => {
        const scrollingElement = iframeRef.current.contentDocument.scrollingElement;
        scrollingElement.scrollTop = Number(event.target.value);
    };

    return (
        <div
            ref={documentBoxRef}
            id={ELEM_ID}
            className={'quotes__document hidden ' + SLIDE_FROM_RIGHT + '1'}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            <iframe
                ref={iframeRef}
                title={title}
                src={src}
                scrolling="yes"
                onLoad={handleDocumentLoad}
                style={{ width: '100%', height: '100%', border: 0 }}
                allow="fullscreen"
            />
            <input
                className="quotes__documentScrollbar"
                type="range"
                min="0"
                max={scrollMetrics.max}
                step="1"
                value={Math.min(scrollMetrics.position, scrollMetrics.max)}
                onChange={handleScrollbarChange}
                aria-label={`Scroll ${title}`}
                title={`Scroll ${title}`}
            />
        </div>
    );
}

let contents = [
    <EmbeddedDocument
        key="writing-sample-1"
        title="Writing sample 1"
        src="/docs/writing-sample-1.html"
    />,
    <EmbeddedDocument
        key="writing-sample-2"
        title="Writing sample 2"
        src="/docs/writing-sample-2.html"
    />
];

let styling = {
    slider: { height: '96vh', width: 'calc((96vh - 24px) * 0.9 * 8.5 / 11 + 8vw)', backgroundColor: 'transparent' },
    bulletsBelow: true,
    bullets: { flex: '0 0 24px', transform: 'translateY(-2.8vh)' },
    buttonLeft: { display: 'flex', justifyContent: 'center', alignItems: 'flex-end', margin: '0 1vw calc(10% + 5vh)', zIndex: '2' },
    buttonRight: { display: 'flex', justifyContent: 'center', alignItems: 'flex-end', margin: '0 1vw calc(10% + 5vh)', zIndex: '2' },
};

let [animationLeft, animationRight] = [SLIDE_FROM_LEFT, SLIDE_FROM_RIGHT];

function Quotes() {
    return (
        <div id='quotes' className='quotes'>
            <div id='quotes__panel'>
                <div id='quotes__box' className='quotes__box hidden' style={{ width: 'calc((96vh - 24px) * 0.9 * 8.5 / 11 + 8vw)' }}>
                    <BulletSlider COMPONENT_HEADER={COMPONENT_HEADER} ELEM_ID={ELEM_ID} numElems={contents.length} contents={contents} styling={styling} ButtonLeft={RoundedArrowButton} ButtonRight={RoundedArrowButton} animationLeft={animationLeft + '1'} animationRight={animationRight + '1'} />
                </div>
            </div>
            <div id='QUOTES'></div>
        </div >
    );
}

export default Quotes;