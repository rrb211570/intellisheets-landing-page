import React, { useEffect } from 'react';
import { HeartbeatButton } from '../../../../..';
import './Stage0.css'

function Stage0() {
    useEffect(() => {
        const section = document.querySelector('#intro_stage0');
        const positioner = document.querySelector('#intro_stage0__messagePositioner');
        const mainMessage = document.querySelector('#intro_stage0__mainMessage');
        const logo = document.querySelector('.initialNav img[alt="Datafolio logo"]');
        const indicator = document.querySelector('#intro_stage1__dashboardProgress');
        if (!section || !positioner || !mainMessage || !logo || !indicator) return undefined;

        const updateMessagePosition = () => {
            const sectionTop = section.getBoundingClientRect().top;
            const logoBottom = logo.getBoundingClientRect().bottom - sectionTop;
            const indicatorTop = indicator.getBoundingClientRect().top - sectionTop;
            positioner.style.top = `${(logoBottom + indicatorTop) / 2}px`;
        };

        updateMessagePosition();
        window.addEventListener('resize', updateMessagePosition);
        mainMessage.classList.remove('active');
        const hideTimeout = setTimeout(() => {
            mainMessage.classList.remove('showSlowly');
            mainMessage.classList.add('hide');
        }, 1000);

        return () => {
            window.removeEventListener('resize', updateMessagePosition);
            clearTimeout(hideTimeout);
        };
    }, []);

    return (
        <div id='intro_stage0'>
            <div id='intro_stage0__panel'>
                <div id='intro_stage0__messagePositioner'>
                    <p id='intro_stage0__mainMessage' className='showSlowly active'>Constructed: Multi-domain
                        <br />
                        <span id='intro_stage0__your'> systems</span> thinking
                    </p>
                </div>
                <div>

                </div>

            </div>
            <div id='INITIAL_SCENE'></div>
        </div>
    );
}
export default Stage0;