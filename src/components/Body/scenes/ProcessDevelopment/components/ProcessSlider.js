import React, { useEffect, useRef } from 'react';
import './ProcessSlider.css'

let mobileURLs = [
    'https://d1wuqbabgpq5e8.cloudfront.net/pictures/UbeMint.jpg',
    'https://d1wuqbabgpq5e8.cloudfront.net/pictures/TastingR&D.jpg',
    'https://d1wuqbabgpq5e8.cloudfront.net/pictures/PracticeKnifework.jpg'
];

function ProcessSlider() {
    const panelRef = useRef(null);

    useEffect(() => {
        const panel = panelRef.current;
        if (!panel) return;

        const updatePanelVisibility = () => {
            const section = panel.closest('#processDevelopment');
            const track = section?.parentElement;
            const quotes = document.querySelector('#quotes');
            if (!track || !quotes) return;

            const pinStart = track.getBoundingClientRect().top + window.scrollY;
            const revealStart = pinStart + window.innerHeight * 0.1;
            const pinEnd = pinStart + window.innerHeight * 0.8;
            const quotesTop = quotes.getBoundingClientRect().top + window.scrollY;
            const quotesTopInViewport = quotesTop - window.scrollY;
            const exitStart = quotesTop - window.innerHeight * 1.55;
            const isVisible = window.scrollY >= revealStart && quotesTopInViewport > 0;
            const isHeld = window.scrollY >= pinEnd && quotesTopInViewport > 0;
            const isExiting = window.scrollY >= exitStart && quotesTopInViewport > 0;

            panel.classList.toggle('is-visible', isVisible && !isExiting);
            panel.classList.toggle('is-held', isHeld);
            panel.classList.toggle('is-exiting', isExiting);
        };

        const resizeImages = () => {
            const images = Array.from(panel.querySelectorAll('img'));
            if (images.some(image => !image.naturalWidth || !image.naturalHeight)) return;

            const isMobile = window.innerWidth <= 600;
            const panelHeight = isMobile
                ? Math.min(360, Math.max(180, window.innerHeight * 0.32))
                : Math.min(480, Math.max(220, window.innerHeight * 0.4));
            const contentHeight = panelHeight - 12;
            const contentWidth = images.reduce(
                (width, image) => width + contentHeight * image.naturalWidth / image.naturalHeight,
                0
            );
            const fixedWidth = images.length * 8 + (images.length - 1) + 4;
            const panelScale = window.innerWidth >= 1440 ? 1.2 : 1;
            const scale = Math.min(
                1,
                Math.max(0, (window.innerWidth * 0.8 / panelScale - fixedWidth) / contentWidth)
            );
            const scaledContentHeight = contentHeight * scale;

            images.forEach(image => {
                const imageContentWidth = scaledContentHeight * image.naturalWidth / image.naturalHeight;
                image.style.width = `${imageContentWidth + 8}px`;
                image.style.height = `${scaledContentHeight + 8}px`;
            });
        };

        window.addEventListener('resize', resizeImages);
        window.addEventListener('scroll', updatePanelVisibility, { passive: true });
        window.addEventListener('resize', updatePanelVisibility);
        const images = panel.querySelectorAll('img');
        images.forEach(image => image.addEventListener('load', resizeImages));
        resizeImages();
        updatePanelVisibility();

        return () => {
            window.removeEventListener('resize', resizeImages);
            window.removeEventListener('scroll', updatePanelVisibility);
            window.removeEventListener('resize', updatePanelVisibility);
            images.forEach(image => image.removeEventListener('load', resizeImages));
        };
    }, []);

    return (
        <div id='processSlider'>
            <div id='processSlider__panel' ref={panelRef}>
                <img className='processSlider__img reveal'
                    src={mobileURLs[0]} alt="UbeMint"
                />
                <img className='processSlider__img reveal'
                    src={mobileURLs[1]} alt="TastingR&D"
                />
                <img className='processSlider__img reveal'
                    src={mobileURLs[2]} alt="PracticeKnifework"
                />
            </div>
            <div id='PROCESS_SLIDER'></div>
        </div>
    );
}
export default ProcessSlider;