import React, { useEffect } from 'react';
import './SignUp.css'

function SignUp() {
    useEffect(() => {

    }, []);

    return (
        <div id='signUp'>
            <div id='signUp__panel' className='signUp__panel hidden'>
                <p id='signUp__msg'>Inquiries: &&&&-@gmail.com</p>
            </div>
            <div id='SIGNUP'></div>
        </div>
    );
}
export default SignUp;