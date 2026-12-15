import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import './Footer.css'

const profileImageURL = 'https://d1wuqbabgpq5e8.cloudfront.net/pictures/profile.jpeg';
const TOTAL_COMPASS_SLOTS = 3;
const FOOTER_MAP_WIDTH = 415;

function Footer() {
    const compassSlotAnchor = useRef(null);
    const compassSlotAnchors = useRef([]);
    const [compassSlotPositions, setCompassSlotPositions] = useState([]);
    const [footerBaseLayout, setFooterBaseLayout] = useState({
        margin: '10vw',
        slotCount: TOTAL_COMPASS_SLOTS,
    });
    const [footerHorizontalShift, setFooterHorizontalShift] = useState(0);
    const [atPageBottom, setAtPageBottom] = useState(false);

    useEffect(() => {
        function updatePageBottomState() {
            setAtPageBottom(
                window.scrollY + window.innerHeight >=
                document.documentElement.scrollHeight - 1
            );
        }

        updatePageBottomState();
        window.addEventListener('scroll', updatePageBottomState, { passive: true });
        window.addEventListener('resize', updatePageBottomState);

        return () => {
            window.removeEventListener('scroll', updatePageBottomState);
            window.removeEventListener('resize', updatePageBottomState);
        };
    }, []);

    useEffect(() => {
        const contents = document.querySelector('#footerBase__contents');
        const bookshelf = document.querySelector('#bookshelf');
        const slot = compassSlotAnchor.current;
        if (!contents || !bookshelf || !slot) return;

        function updateFooterBaseLayout() {
            const viewportWidth = document.documentElement.clientWidth;
            const preferredMargin = viewportWidth * 0.1;
            const minimumMargin = viewportWidth * 0.02;
            const itemGap = viewportWidth * 0.02;
            const bookshelfOffsetRatio = 0.065;
            const bookshelfWidth = bookshelf.getBoundingClientRect().width;
            const slotWidth = slot.getBoundingClientRect().width;
            const slotGap = parseFloat(window.getComputedStyle(slot.parentElement).columnGap) || 0;
            const availableWidthAtMinimumMargin = viewportWidth - minimumMargin * 4;
            let slotCount = TOTAL_COMPASS_SLOTS;

            while (
                slotCount > 1 &&
                bookshelfWidth + itemGap + slotWidth * slotCount +
                    slotGap * (slotCount - 1) +
                    availableWidthAtMinimumMargin * bookshelfOffsetRatio >
                    availableWidthAtMinimumMargin
            ) {
                slotCount -= 1;
            }

            const requiredWidth =
                bookshelfWidth + itemGap + slotWidth * slotCount + slotGap * (slotCount - 1);
            const margin = Math.min(
                preferredMargin,
                Math.max(
                    minimumMargin,
                    (viewportWidth - requiredWidth / (1 - bookshelfOffsetRatio)) / 4
                )
            );
            const layout = {
                margin: `${(margin / viewportWidth) * 100}vw`,
                slotCount,
            };

            setFooterBaseLayout(currentLayout =>
                currentLayout.margin === layout.margin &&
                    currentLayout.slotCount === layout.slotCount
                    ? currentLayout
                    : layout
            );
        }

        updateFooterBaseLayout();
        window.addEventListener('resize', updateFooterBaseLayout);
        const observer = new ResizeObserver(updateFooterBaseLayout);
        observer.observe(contents);
        observer.observe(bookshelf);
        observer.observe(slot);

        return () => {
            window.removeEventListener('resize', updateFooterBaseLayout);
            observer.disconnect();
        };
    }, [footerBaseLayout.slotCount]);

    useEffect(() => {
        const map = document.querySelector('#footer__map');
        const slotBelt = document.querySelector('#slotBelt');
        if (!map || !slotBelt) return;

        let updateFrame = null;
        function updateFooterHorizontalShift() {
            if (updateFrame !== null) window.cancelAnimationFrame(updateFrame);
            updateFrame = window.requestAnimationFrame(() => {
                updateFrame = null;
                const viewportWidth = document.documentElement.clientWidth;
                const mapLeft = map.getBoundingClientRect().left;
                const availableMapWidth = Math.max(0, viewportWidth - window.innerWidth * 0.03 - mapLeft - 1);
                const nextMapWidth = Math.min(FOOTER_MAP_WIDTH, availableMapWidth);
                if (Math.abs(map.getBoundingClientRect().width - nextMapWidth) > 0.1) {
                    map.style.width = `${nextMapWidth}px`;
                }

                const mapRight = map.getBoundingClientRect().right;
                const beltRight = slotBelt.getBoundingClientRect().right;
                const nextShift = (footerHorizontalShift + mapRight - beltRight) / 2;

                setFooterHorizontalShift(currentShift =>
                    Math.abs(currentShift - nextShift) < 0.5 ? currentShift : nextShift
                );
            });
        }

        updateFooterHorizontalShift();
        window.addEventListener('resize', updateFooterHorizontalShift);
        const observer = new ResizeObserver(updateFooterHorizontalShift);
        observer.observe(map);
        observer.observe(slotBelt);

        return () => {
            window.removeEventListener('resize', updateFooterHorizontalShift);
            observer.disconnect();
            if (updateFrame !== null) window.cancelAnimationFrame(updateFrame);
        };
    }, [footerHorizontalShift, footerBaseLayout.margin, footerBaseLayout.slotCount]);

    useEffect(() => {
        const profileFrame = document.querySelector('#footer__profileFrame');
        const bookshelf = document.querySelector('#bookshelf');
        const baseContents = document.querySelector('#footerBase__contents');
        const footer = document.querySelector('#footer');
        if (!profileFrame || !bookshelf || !baseContents || !footer) return;

        function alignBookshelfWithProfile() {
            const profileFrameRect = profileFrame.getBoundingClientRect();
            const bookshelfRect = bookshelf.getBoundingClientRect();
            const outlineOffset =
                parseFloat(window.getComputedStyle(profileFrame, '::before').left) || 0;
            const currentAlignment =
                parseFloat(
                    window.getComputedStyle(bookshelf)
                        .getPropertyValue('--bookshelf-profile-alignment')
                ) || 0;
            const alignmentOffset =
                currentAlignment + profileFrameRect.left + outlineOffset - bookshelfRect.left;

            bookshelf.style.setProperty(
                '--bookshelf-profile-alignment',
                `${alignmentOffset}px`
            );
        }

        alignBookshelfWithProfile();
        window.addEventListener('resize', alignBookshelfWithProfile);
        const observer = new ResizeObserver(alignBookshelfWithProfile);
        observer.observe(profileFrame);
        observer.observe(bookshelf);
        observer.observe(baseContents);
        const footerStyleObserver = new MutationObserver(alignBookshelfWithProfile);
        footerStyleObserver.observe(footer, {
            attributes: true,
            attributeFilter: ['style'],
        });

        return () => {
            window.removeEventListener('resize', alignBookshelfWithProfile);
            observer.disconnect();
            footerStyleObserver.disconnect();
            bookshelf.style.removeProperty('--bookshelf-profile-alignment');
        };
    }, []);

    useEffect(() => {
        let animationFrame = null;

        function updateCompassSlotPosition() {
            if (animationFrame !== null) return;

            animationFrame = window.requestAnimationFrame(() => {
                animationFrame = null;
                const positions = compassSlotAnchors.current.flatMap(anchor => {
                    if (!anchor) return [];

                    const { top, left } = anchor.getBoundingClientRect();
                    return [{
                        top: top + window.scrollY,
                        left: left + window.scrollX
                    }];
                });

                setCompassSlotPositions(currentPositions =>
                    currentPositions.length === positions.length &&
                        currentPositions.every((position, index) =>
                            position.top === positions[index].top &&
                            position.left === positions[index].left
                        )
                        ? currentPositions
                        : positions
                );
            });
        }

        updateCompassSlotPosition();
        window.addEventListener('resize', updateCompassSlotPosition);

        return () => {
            window.removeEventListener('resize', updateCompassSlotPosition);
            if (animationFrame !== null) {
                window.cancelAnimationFrame(animationFrame);
            }
        };
    }, [footerBaseLayout.slotCount, footerHorizontalShift]);

    return (
        <>
            <div
                id='footer'
                className={`footer${atPageBottom ? ' footer--at-page-bottom' : ''}`}
                style={{
                    height: '100vh',
                    width: '100vw',
                    '--footer-background-image': "url('/sei0.png')",
                    '--footer-base-margin': footerBaseLayout.margin,
                    '--footer-horizontal-shift': `${footerHorizontalShift}px`,
                }}
            >
                <div id='footer__content'>
                    <div id='footer__profile'>
                        <div id='footer__profileFrame'>
                            <img src={profileImageURL} alt="Profile" style={{ border: '4px solid #4A6F73',
    outline: '2px solid #C9B896',
    outlineOffset: '4px'}} />
                        </div>
                        <p id='footer__contactMsg'>Rakesh Bandi<br></br>Inquiries: rbandi211570@gmail.com</p>
                    </div>
                    <div id='footer__contact'>
                        <img id='footer__map' src='/transparent_map.png' alt='contact map' />
                    </div>
                </div>
                <div
                    className={`footerBase${footerBaseLayout.slotCount === 1 ? ' footerBase--single-slot' : ''}`}
                >
                    <div id='footerBase__contents'>
                        <div id='bookshelf'>
                            <img id='bookshelf__img' src='/book_ivory.png' alt='bookshelf' />
                        </div>
                        <div id='slotBelt'>
                            {Array.from(
                                { length: footerBaseLayout.slotCount },
                                (_, visibleIndex) => {
                                    const index = TOTAL_COMPASS_SLOTS - footerBaseLayout.slotCount + visibleIndex;
                                    return (
                                        <div
                                            className='compassSlotAnchor'
                                            key={index}
                                            ref={element => {
                                                compassSlotAnchors.current[index] = element;
                                                if (index === TOTAL_COMPASS_SLOTS - 1) {
                                                    compassSlotAnchor.current = element;
                                                }
                                            }}
                                        />
                                    );
                                }
                            )}
                        </div>
                    </div>
                </div>
            </div>
            {compassSlotPositions.length > 0 && createPortal(
                compassSlotPositions.map((position, index) => (
                    <div
                        className='compassSlot'
                        aria-hidden='true'
                        key={index}
                        style={{
                            top: position.top,
                            left: position.left
                        }}
                    />
                )),
                document.body
            )}
        </>
    );
}

export default Footer;