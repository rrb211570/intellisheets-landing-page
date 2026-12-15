import React, { useEffect } from 'react';
import './css/Stage1.css';
import './css/slide.css';
import './css/desktopDashboard.css';

let imageLinkIndex = 0;
let tabletURLs = [
    'https://d1wuqbabgpq5e8.cloudfront.net/videos/editor.mp4',
    'https://d1wuqbabgpq5e8.cloudfront.net/videos/go_demo.mp4',
    'https://d1wuqbabgpq5e8.cloudfront.net/videos/oc-demo.mkv'
];

const DASHBOARD_TRIGGER_POSITIONS = [305, 238, 172];
const DASHBOARD_RELEASE_TRIGGER_POSITION = 105;

function Stage1() {
    useEffect(() => {
        let animationFrame = null;

        function scheduleProgressUpdate() {
            if (animationFrame !== null) return;

            animationFrame = window.requestAnimationFrame(() => {
                animationFrame = null;
                updateDashboardProgress();
            });
        }

        scheduleProgressUpdate();
        window.addEventListener('scroll', scheduleProgressUpdate, { passive: true });
        window.addEventListener('resize', scheduleProgressUpdate);

        return () => {
            window.removeEventListener('scroll', scheduleProgressUpdate);
            window.removeEventListener('resize', scheduleProgressUpdate);
            if (animationFrame !== null) {
                window.cancelAnimationFrame(animationFrame);
            }
        };
    }, []);

    return (
        <div id='intro_stage1'>
            <div id='intro_stage1__panel'>
                <div id='intro_stage1__desktopDashboard' className='desktopDashboard desktopDashboardTransition releaseTop'>
                    <video id='intro_stage1__desktopDashboardVid' className='hidden slideFromBottom' width="640" height="360" controls autoPlay muted playsInline>
                        <source src={tabletURLs[imageLinkIndex]} type="video/mp4" />
                    </video>
                </div>
                <div
                    id='intro_stage1__dashboardProgress'
                    className='dashboardProgress dashboardProgress--leadIn reveal'
                    role='progressbar'
                    aria-label='Dashboard examples'
                    aria-valuemin='0'
                    aria-valuemax='100'
                    aria-valuenow='0'
                >
                    <div className='dashboardProgress__track'>
                        {[0, 1, 2].map((stage) => (
                            <span className='dashboardProgress__point' key={stage} />
                        ))}
                        <span className='dashboardProgress__thumb' />
                    </div>
                </div>
            </div>
            <div id='EXAMPLE_DASHBOARDS'></div>
        </div>
    );
}

function resetAndPlayVideo(tablet, source) {
    tablet.pause();
    tablet.muted = true;
    tablet.src = source;
    tablet.oncanplay = function () {
        tablet.currentTime = 0;
        tablet.play().catch(function (error) {
            console.error('Unable to autoplay dashboard video:', error);
        });
        tablet.oncanplay = null;
    };
    tablet.load();
}

function updateDashboardProgress() {
    const progress = document.querySelector('#intro_stage1__dashboardProgress');
    const endpoint = document.querySelector('#EXAMPLE_DASHBOARDS');
    if (!progress || !endpoint) return;

    const endpointTop = endpoint.getBoundingClientRect().top + window.scrollY;
    const triggerScrollPositions = DASHBOARD_TRIGGER_POSITIONS.map(
        triggerPosition => endpointTop - (triggerPosition * window.innerHeight) / 100
    );
    const releaseScrollPosition = Math.max(
        1,
        endpointTop - (DASHBOARD_RELEASE_TRIGGER_POSITION * window.innerHeight) / 100
    );
    const scrollProgress = Math.min(
        1,
        Math.max(0, window.scrollY / releaseScrollPosition)
    );
    const value = scrollProgress * 100;

    progress.setAttribute('aria-valuenow', String(Math.round(value)));
    progress.style.setProperty('--dashboard-progress', `${value}%`);
    progress.style.setProperty(
        '--dashboard-point-1',
        `${(triggerScrollPositions[0] / releaseScrollPosition) * 100}%`
    );
    progress.style.setProperty(
        '--dashboard-point-2',
        `${(triggerScrollPositions[1] / releaseScrollPosition) * 100}%`
    );
    progress.style.setProperty(
        '--dashboard-point-3',
        `${(triggerScrollPositions[2] / releaseScrollPosition) * 100}%`
    );
    progress.classList.toggle(
        'dashboardProgress--leadIn',
        window.scrollY < triggerScrollPositions[0]
    );
}

function resetRevealedVideo() {
    let tablet = document.querySelector('#intro_stage1__desktopDashboardVid');
    resetAndPlayVideo(tablet, tabletURLs[imageLinkIndex]);
    updateDashboardProgress();
}

function revealPrev() {
    if (imageLinkIndex > 0) {
        let tablet = document.querySelector('#intro_stage1__desktopDashboardVid');
        imageLinkIndex--;
        updateDashboardProgress();
        tablet.classList.remove('slideFromTop');
        tablet.classList.remove('slideFromBottom');
        window.requestAnimationFrame(function (time) { // re-triggers the animation frame
            window.requestAnimationFrame(function (time) {
                resetAndPlayVideo(tablet, tabletURLs[imageLinkIndex]);
                tablet.classList.add('slideFromTop');
            });
        });
    }
}

function revealNext() {
    if (imageLinkIndex < 2) {
        let tablet = document.querySelector('#intro_stage1__desktopDashboardVid');
        imageLinkIndex++;
        updateDashboardProgress();
        tablet.classList.remove('slideFromTop');
        tablet.classList.remove('slideFromBottom');
        window.requestAnimationFrame(function (time) { // re-triggers the animation frame
            window.requestAnimationFrame(function (time) {
                resetAndPlayVideo(tablet, tabletURLs[imageLinkIndex]);
                tablet.classList.add('slideFromBottom');
            });
        });
    }
}

export { Stage1, revealPrev, revealNext, resetRevealedVideo };