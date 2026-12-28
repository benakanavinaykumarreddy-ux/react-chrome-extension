import React, { useEffect, useState } from "react";
import './colors.css';

export default function WatchMyReadings() {
    // State variables to manage readings, index, read interval, threshold, alignment, width, and trigger status.
    const [readings, setReadings] = useState([]);
    // Index to keep track of the number of readings taken.
    const [index, setIndex] = useState(1);
    // State variable to manage the interval at which readings are taken, initialized to 2 seconds.
    const [readInterval, setReadInterval] = useState(2);
    // State variable to manage the threshold for triggering alerts, initialized to 1 point.
    const [threshold, setThreshold] = useState(1);
    // State variable to manage the alignment of the component, initialized to 'right'.
    const [alignment, setAlignment] = useState('right');
    // State variable to manage the width of the component, initialized to 350 pixels.
    const [width, setWidth] = useState(170);
    // State variable to manage the trigger status, initialized to an empty string.
    const [trigger, setTrigger] = useState(null);
    // State variable to manage the type of change detected in readings, initialized to 'neutral'.
    const [changeType, setChangeType] = useState('neutral');

    useEffect(() => {
        const interval = setInterval(() => {
            // Read the value from the element with class "lpu38Pri" and clean it up by removing currency symbols and commas.
            let value = document.getElementsByClassName("lpu38Pri")[0]?.innerText.replaceAll("₹", '').replaceAll(",", '');
            if (value !== null && value !== "" && value !== undefined) {

                //Read from 58 second and continue till 13 second for every minute and reset for each minute.
                if (readings.length === 0) {
                    setReadings([
                        ...readings,
                        { id: index, changeVal: parseFloat(value), changeTime: new Date(), alert: false, type: 'neutral' }
                    ]);
                }
                else {
                    let prevVal = readings[0].changeVal;
                    let lastVal = readings.at(-1).changeVal;
                    let changePointsFromMin = parseFloat(value) - prevVal;
                    let absChange = Math.abs(changePointsFromMin);
                    // console.log(`Previous Value: ${prevVal}, Last Value: ${lastVal}, Change Points from Min: ${changePointsFromMin}, Absolute Change: ${absChange.toFixed(2)}`);

                    // If the trigger is empty and the previous value is not equal to the last value, set the trigger based on whether the absolute change exceeds the threshold.
                    if (trigger === null && prevVal !== lastVal) {
                        setTrigger(absChange >= threshold ? 'active' : 'disable');
                        setChangeType(absChange >= threshold ? (changePointsFromMin > 0 ? 'increase' : 'decrease') : 'neutral');
                        // console.log(`Trigger value ${trigger}`);
                    }
                    let isAlert = trigger === 'active' && absChange > threshold;
                    // console.log(`Alert ${isAlert}, Trigger ${trigger}`);

                    let type = (trigger === 'active' && readings.at(-1)?.changeVal !== readings.at(-2)?.changeVal) ? (changePointsFromMin > 0 ? 'increase' : 'decrease') : 'neutral';
                    // console.log(`Type ${type}`);

                    // console.log(`Current Value: ${value}, Previous Value: ${prevVal}, Last Value: ${lastVal}, 
                    //     Change Points from Min: ${changePointsFromMin.toFixed(2)}, Change Points from Last: ${(parseFloat(value) - lastVal).toFixed(2)}, Alert: ${isAlert}, Type: ${type}`);

                    // Readings are updated only if the last reading's time is less than 15 seconds or greater than 59 seconds.
                    if (readings.at(-1)?.changeTime.getSeconds() < 15 || readings.at(-1)?.changeTime.getSeconds() > 57) {
                        // console.log(`Adding new reading at ${new Date().toLocaleTimeString()} with value ${value} and change points from min ${changePointsFromMin.toFixed(2)} 
                        // and change points from last ${(parseFloat(value) - lastVal).toFixed(2)}`);

                        setReadings([
                            ...readings,
                            { id: index, changeVal: parseFloat(value), changeTime: new Date(), alert: isAlert, type: type }
                        ]);
                    }

                    // console.log(`Readings: ${JSON.stringify(readings)}`);

                    // If the last reading's type is either 'increase' or 'decrease', an alert is triggered and a fetch request is made to the specified API endpoint.
                    if (trigger === 'active' && changeType === readings.at(-1)?.type && ['increase', 'decrease'].includes(readings.at(-1)?.type)) {
                        // console.log(`Alert triggered at ${new Date().toLocaleTimeString()} with value ${value} and change points from min ${changePointsFromMin.toFixed(2)} and change points from last ${(parseFloat(value) - lastVal).toFixed(2)}`);

                        // Fetch request to the API endpoint to send the readings data for Buzzer sound or any other alert mechanism. The response is alerted to the user.
                        fetch("http://localhost:60986/api/values")
                            .then((res) => res.json())
                            .then((json) => {
                                alert(JSON.stringify(json))
                            });
                    }

                    // If the last reading's time is between 15 and 58 seconds, the readings are reset to an empty array and the trigger is cleared.
                    if (readings.at(-1)?.changeTime.getSeconds() > 14 && readings.at(-1)?.changeTime.getSeconds() < 58) {
                        setReadings([]);
                        setTrigger(null);
                    }
                }
                setIndex(index + 1);
            }
        }, 1000);

        return () => clearInterval(interval);
    });

    // Handler for changing the read interval based on user input.
    const handleIntervalChange = (event) => {
        const value = event.target.value;
        setReadInterval(value);
    }

    // Handlers for increasing and decreasing the width of the component, ensuring it stays within specified bounds.
    const increaseWidth = () => {
        setWidth(prev => Math.min(prev + 5, 600));
    };

    // Handler for decreasing the width of the component, ensuring it does not go below a minimum value.
    const decreaseWidth = () => {
        setWidth(prev => Math.max(prev - 5, 170));
    };

    // Handler for changing the threshold value based on user input.
    const handleThresholdChange = (event) => {
        const value = event.target.value;
        setThreshold(value);
    }

    return (
        <div className="extension-container" style={{ position: 'fixed', top: '10px', [alignment]: '10px', width: `${width}px`, background: 'white', borderRadius: '10px', boxShadow: '0 4px 20px rgba(0,0,0,0.15)', padding: '15px', zIndex: 10000, maxHeight: '100vh', overflowY: 'auto' }}>
            <div className="controls row pt-1 pb-1 border-bottom align-items-center">
                <div className="col-6">
                    <button onClick={() => setAlignment('left')}>Left</button>
                </div>
                <div className="col-6 pr-0" style={{ 'text-align': 'end' }}>
                    <button onClick={() => setAlignment('right')}>Right</button>
                </div>
            </div>
            <div className="row">
                <div className="col-6">
                    <label>Width: {width}px</label>
                </div>
                <div className="col-6" style={{ 'text-align': 'end' }}>
                    <div className="width-control">
                        <button onClick={decreaseWidth}>-</button>
                        <button onClick={increaseWidth}>+</button>
                    </div>
                </div>
            </div>
            <div className="inner-container">
                {/* <div className="lpu38Pri valign-wrapper false displayBase"><span className="lpu38San">₹</span><span className="p-4">{readInterval}</span></div> */}
                {/* <div className="mb-2"><input style={{ 'width': '100px' }} type="text" onChange={handleIntervalChange} value={readInterval} /></div> */}
                <div className="row">
                    <div className="col-12">
                        <div className="row pt-1 pb-1 border-bottom align-items-center">
                            <div className="col"><b>{threshold} points</b></div>
                            <div className="col"><input style={{ 'width': '100px' }} type="text" onChange={handleThresholdChange} value={threshold} /></div>
                        </div>
                        <div className="row">
                            <table className="table table-striped table-hover table-sm">
                                <thead>
                                    <tr>
                                        <th scope="col" className="p-2 col-2 align-middle">#</th>
                                        <th scope="col" className="p-2 col-4 align-middle">Value</th>
                                        <th scope="col" className="p-2 col-6 align-middle">Time</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {readings.map((x, rowIndex) => (
                                        <tr className={x.type === 'increase' ? 'table-success' : x.type === 'decrease' ? 'table-danger' : 'table-secondary'}>
                                            <td scope="row" className="p-2 col-2 align-middle">{rowIndex + 1}</td>
                                            <td className="p-2 col-4 align-middle">{x.changeVal}</td>
                                            <td className="p-2 col-6 align-middle">{x.changeTime.toTimeString().replaceAll(' GMT+0530 (India Standard Time)', '')}</td>
                                        </tr>
                                    ))
                                    }
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div >);
}