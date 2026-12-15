import React, { useEffect } from 'react';
import { Intro, ProcessDevelopment, Ending } from './scenes'
import ScrollTracker from '../general/ScrollTracker/ScrollTracker';

let jk = 1;
    
function Body() {
    useEffect(() => {

    }, []);

    return (
        <div id='body'>
            <ScrollTracker />
            <Intro />
            <ProcessDevelopment />
            {Ending(jk, jk, jk)}
        </div>
    );
}
export default Body;