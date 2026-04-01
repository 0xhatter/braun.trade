'use client';

import React, { useState, useEffect, useRef } from 'react';
import styles from './PulseTraderTerminalV6.module.css';

export default function PulseTraderTerminalV6() {
    const [powerOn, setPowerOn] = useState(false);
    const [recording, setRecording] = useState(true);
    const [activeMode, setActiveMode] = useState('freq');
    const [sigTime, setSigTime] = useState('00:00:00:00');
    const [sigStatus, setSigStatus] = useState('LINK_ESTABLISHED');

    const dialRef = useRef(null);
    const faderTrackRefs = useRef([]);
    const faderKnobRefs = useRef([]);
    const radialCvsRef = useRef(null);
    const waveCvsRef = useRef(null);
    const waveWrapRef = useRef(null);
    const startTimeRef = useRef(Date.now());
    const frameRef = useRef(0);
    const waveDataRef = useRef(new Array(120).fill(0));

    // Dial handling
    useEffect(() => {
        const dial = dialRef.current;
        if (!dial) return;

        let angle = -45;
        let isDragging = false;
        let lastY = 0;
        let lastX = 0;

        function applyRotation() {
            dial.style.transform = `rotate(${angle}deg)`;
        }
        applyRotation();

        const onMouseDown = (e) => {
            e.preventDefault();
            isDragging = true;
            lastY = e.clientY;
            lastX = e.clientX;
            dial.style.cursor = 'grabbing';
            document.body.style.userSelect = 'none';
        };

        const onMouseMove = (e) => {
            if (!isDragging) return;
            const dy = e.clientY - lastY;
            const dx = e.clientX - lastX;
            angle += dx * 0.8 - dy * 0.4;
            angle = Math.max(-150, Math.min(150, angle));
            lastY = e.clientY;
            lastX = e.clientX;
            applyRotation();
        };

        const onMouseUp = () => {
            if (isDragging) {
                isDragging = false;
                dial.style.cursor = 'pointer';
                document.body.style.userSelect = '';
            }
        };

        dial.addEventListener('mousedown', onMouseDown);
        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);

        return () => {
            dial.removeEventListener('mousedown', onMouseDown);
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
        };
    }, []);

    // Fader handling
    useEffect(() => {
        let cleanupFns = [];
        faderKnobRefs.current.forEach((knob, idx) => {
            if(!knob) return;
            const track = faderTrackRefs.current[idx];
            if(!track) return;

            const trackH = 120;
            const knobH = 14;
            const minTop = 0;
            const maxTop = trackH - knobH;

            let isDragging = false;
            let startY = 0;
            let startTop = 0;

            const defaultTops = ['20px', '72px', '42px', '96px'];
            knob.style.top = defaultTops[idx];

            const onMouseDown = (e) => {
                e.preventDefault();
                isDragging = true;
                startY = e.clientY;
                startTop = knob.offsetTop;
                knob.style.cursor = 'grabbing';
                document.body.style.userSelect = 'none';
            };

            const onMouseMove = (e) => {
                if (!isDragging) return;
                const delta = e.clientY - startY;
                let newTop = startTop + delta;
                newTop = Math.max(minTop, Math.min(maxTop, newTop));
                knob.style.top = newTop + 'px';
                knob.style.left = '50%';
                knob.style.transform = 'translateX(-50%)';
            };

            const onMouseUp = () => {
                if (isDragging) {
                    isDragging = false;
                    knob.style.cursor = 'ns-resize';
                    document.body.style.userSelect = '';
                }
            };

            knob.addEventListener('mousedown', onMouseDown);
            document.addEventListener('mousemove', onMouseMove);
            document.addEventListener('mouseup', onMouseUp);

            cleanupFns.push(() => {
                knob.removeEventListener('mousedown', onMouseDown);
                document.removeEventListener('mousemove', onMouseMove);
                document.removeEventListener('mouseup', onMouseUp);
            });
        });

        return () => cleanupFns.forEach(fn => fn());
    }, []);

    // Signal Monitor Canvas Animation
    useEffect(() => {
        const rCtx = radialCvsRef.current?.getContext('2d');
        const wCtx = waveCvsRef.current?.getContext('2d');
        if (!rCtx || !wCtx) return;

        let animationFrameId;

        const resizeWave = () => {
            if(waveCvsRef.current && waveWrapRef.current) {
                waveCvsRef.current.width  = waveWrapRef.current.offsetWidth;
                waveCvsRef.current.height = waveWrapRef.current.offsetHeight;
            }
        };
        resizeWave();
        window.addEventListener('resize', resizeWave);

        const drawRadial = () => {
            if (!rCtx) return;
            rCtx.clearRect(0, 0, 80, 80);
            const N = 48, cx = 40, cy = 40, r = 28;
            const t = Date.now() * 0.002;
            for (let i = 0; i < N; i++) {
                const a = (i / N) * Math.PI * 2;
                const noise = recording ? (Math.sin(i * 0.25 + t) * 5 + Math.random() * 3) : 0.5;
                rCtx.save();
                rCtx.translate(cx, cy);
                rCtx.rotate(a);
                rCtx.beginPath();
                rCtx.moveTo(0, -r);
                rCtx.lineTo(0, -r - noise);
                rCtx.strokeStyle = recording ? '#1A1D18' : 'rgba(26,29,24,0.12)';
                rCtx.lineWidth = 1.2;
                rCtx.stroke();
                rCtx.restore();
            }
        };

        const drawWave = () => {
            if (!wCtx || !waveCvsRef.current) return;
            const W = waveCvsRef.current.width, H = waveCvsRef.current.height;
            wCtx.clearRect(0, 0, W, H);

            if (recording) {
                waveDataRef.current.push(Math.sin(frameRef.current * 0.09) * (H / 3) + (Math.random() - 0.5) * 10);
            } else {
                waveDataRef.current.push(0);
            }
            waveDataRef.current.shift();

            for (let row = 1; row < 4; row++) {
                wCtx.beginPath();
                wCtx.moveTo(0, (H / 4) * row);
                wCtx.lineTo(W, (H / 4) * row);
                wCtx.strokeStyle = 'rgba(26,29,24,0.07)';
                wCtx.lineWidth = 1;
                wCtx.stroke();
            }

            wCtx.beginPath();
            const step = W / (waveDataRef.current.length - 1);
            for (let i = 0; i < waveDataRef.current.length; i++) {
                const x = i * step, y = H / 2 + waveDataRef.current[i];
                i === 0 ? wCtx.moveTo(x, y) : wCtx.lineTo(x, y);
            }
            wCtx.strokeStyle = recording ? '#1A1D18' : 'rgba(26,29,24,0.15)';
            wCtx.lineWidth = 1.5;
            wCtx.lineJoin = 'round';
            wCtx.lineCap = 'round';
            wCtx.stroke();
        };

        const updateTimer = () => {
            if (!recording || !startTimeRef.current) return;
            const d = Date.now() - startTimeRef.current;
            const pad = n => String(n).padStart(2, '0');
            const ms = Math.floor((d % 1000) / 10);
            const s = Math.floor((d / 1000) % 60);
            const m = Math.floor((d / 60000) % 60);
            const h = Math.floor(d / 3600000);
            setSigTime(`${pad(h)}:${pad(m)}:${pad(s)}:${pad(ms)}`);
        };

        const loop = () => {
            frameRef.current++;
            drawRadial();
            drawWave();
            updateTimer();
            animationFrameId = requestAnimationFrame(loop);
        };
        loop();

        return () => {
            window.removeEventListener('resize', resizeWave);
            cancelAnimationFrame(animationFrameId);
        };
    }, [recording]);

    return (
        <div className={styles.v6Wrapper}>
            <div className={styles.device}>
                <div className={`${styles.screw} ${styles.tl}`}></div>
                <div className={`${styles.screw} ${styles.tr}`}></div>
                <div className={`${styles.screw} ${styles.bl}`}></div>
                <div className={`${styles.screw} ${styles.br}`}></div>

                <div className={styles.header}>
                    <div className={styles.headerLeft}>
                        <span className={styles.tBrand}>System 45</span>
                        <span className={styles.tModel}>Control Logic Unit / Mod. 8</span>
                    </div>
                    <div className={styles.headerRight}>
                        <div>
                            <div className={styles.tLabel}>power</div>
                            <div className={styles.tModel} style={{ color: 'var(--ink-primary)' }}>220v / 50hz</div>
                        </div>
                        <div>
                            <div className={styles.tLabel}>status</div>
                            <div className={styles.tModel} style={{ color: 'var(--accent-green)' }}>online</div>
                        </div>
                    </div>
                </div>

                <div className={styles.mainInterface}>
                    <div className={styles.matrixSection}>
                        <span className={styles.tLabel}>command matrix</span>
                        <div className={styles.matrixGrid}>
                            <div className={`${styles.btn} ${styles.redDot}`}><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5" fill="var(--accent-red)" stroke="none"></circle></svg></div>
                            <div className={styles.btn}><svg viewBox="0 0 24 24"><polygon points="9,7 17,12 9,17" strokeLinejoin="round"></polygon></svg></div>
                            <div className={styles.btn}><svg viewBox="0 0 24 24"><path d="M8,6 v12 M16,6 v12"></path></svg></div>
                            <div className={styles.btn}><svg viewBox="0 0 24 24"><path d="M12,6 v12 M6,12 h12"></path></svg></div>
                            <div className={styles.btn}><svg viewBox="0 0 24 24"><path d="M6,6 l12,12 M18,6 l-12,12"></path></svg></div>
                            <div className={styles.btn}><svg viewBox="0 0 24 24"><path d="M12,7 v10 M8,14 l4,4 l4,-4"></path></svg></div>
                            
                            <div className={styles.btn}><svg viewBox="0 0 24 24"><circle cx="10" cy="14" r="3"></circle><path d="M13,11 l3,-3 M14.5,13.5 l3,3"></path></svg></div>
                            <div className={styles.btn}><svg viewBox="0 0 24 24"><rect x="6" y="6" width="7" height="7" rx="1"></rect><rect x="13" y="13" width="5" height="5" rx="1"></rect></svg></div>
                            <div className={styles.btn}><svg viewBox="0 0 24 24"><path d="M6,12 a6,6 0 1,1 6,6"></path><path d="M6,12 l-2,-2 M6,12 l-2,2"></path></svg></div>
                            <div className={styles.btn}><svg viewBox="0 0 24 24"><path d="M18,12 a6,6 0 1,0 -6,6"></path><path d="M18,12 l2,-2 M18,12 l2,2"></path></svg></div>
                            <div className={`${styles.btn} ${styles.activeState}`}><svg viewBox="0 0 24 24"><path d="M6,8 h12 M6,12 h12 M6,16 h12"></path></svg></div>
                            <div className={styles.btn}><svg viewBox="0 0 24 24"><path d="M8,6 v12 M12,6 v12 M16,6 v12"></path></svg></div>

                            <div className={styles.btn}><svg viewBox="0 0 24 24"><path d="M16,12 h-9 M10,8 l-4,4 l4,4"></path></svg></div>
                            <div className={styles.btn}><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="1.2" fill="var(--engraving)" stroke="none"></circle><circle cx="8" cy="8" r="1.2" fill="var(--engraving)" stroke="none"></circle><circle cx="16" cy="8" r="1.2" fill="var(--engraving)" stroke="none"></circle><circle cx="8" cy="16" r="1.2" fill="var(--engraving)" stroke="none"></circle><circle cx="16" cy="16" r="1.2" fill="var(--engraving)" stroke="none"></circle><circle cx="12" cy="7" r="1.2" fill="var(--engraving)" stroke="none"></circle><circle cx="12" cy="17" r="1.2" fill="var(--engraving)" stroke="none"></circle><circle cx="7" cy="12" r="1.2" fill="var(--engraving)" stroke="none"></circle><circle cx="17" cy="12" r="1.2" fill="var(--engraving)" stroke="none"></circle></svg></div>
                            <div className={styles.btn}><svg viewBox="0 0 24 24"><path d="M8,10 a2,2 0 1,0 4,0 a2,2 0 1,0 -4,0"></path><path d="M12,10 a2,2 0 1,0 4,0 a2,2 0 1,0 -4,0"></path><path d="M10,12 l2,4 l2,-4"></path></svg></div>
                            <div className={styles.btn}><svg viewBox="0 0 24 24"><rect x="8" y="10" width="8" height="8" rx="1"></rect><path d="M10,10 v-2 a2,2 0 0,1 4,0 v2"></path></svg></div>
                            <div className={styles.btn}><svg viewBox="0 0 24 24"><path d="M6,13 l4,4 l8,-8"></path></svg></div>
                            <div className={styles.btn}><svg viewBox="0 0 24 24"><rect x="8" y="14" width="8" height="4" rx="1"></rect><path d="M12,14 v-4 M10,10 h4"></path></svg></div>

                            <div className={styles.btn}><svg viewBox="0 0 24 24"><path d="M17,12 h-10 M11,8 l-4,4 l4,4"></path></svg></div>
                            <div className={styles.btn}><svg viewBox="0 0 24 24"><circle cx="12" cy="6" r="2"></circle><circle cx="7" cy="15" r="2"></circle><circle cx="17" cy="15" r="2"></circle><path d="M12,8 l-5,5 M12,8 l5,5 M7,15 h10"></path></svg></div>
                            <div className={styles.btn}><svg viewBox="0 0 24 24"><rect x="7" y="5" width="10" height="14" rx="2"></rect><path d="M10,9 h4 M10,12 h4 M10,15 h2"></path></svg></div>
                            <div className={styles.btn}><svg viewBox="0 0 24 24"><path d="M8,15 c0,-4 8,-4 8,0"></path><path d="M14,15 l2,2 M14,15 l-2,2"></path></svg></div>
                            <div className={styles.btn}><svg viewBox="0 0 24 24"><path d="M7,14 a3,3 0 0,1 3,-3 h4 a3,3 0 0,1 0,6 h-7"></path><path d="M14,11 l3,3 l-3,3"></path></svg></div>
                            <div className={styles.btn}><svg viewBox="0 0 24 24"><rect x="5" y="11" width="5" height="5" rx="1"></rect><rect x="13" y="7" width="5" height="5" rx="1"></rect><rect x="13" y="14" width="5" height="5" rx="1"></rect><path d="M10,14 h3 M16,12 v2"></path></svg></div>

                            <div className={styles.btn}><svg viewBox="0 0 24 24"><path d="M7,8 h10 M7,16 h10 M12,5 v14"></path></svg></div>
                            <div className={styles.btn}><svg viewBox="0 0 24 24"><path d="M5,12 c4,-7 10,7 14,0"></path></svg></div>
                            <div className={styles.btn}><svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="1"></rect><path d="M9,9 l6,6 M15,9 l-6,6"></path></svg></div>
                            <div className={`${styles.btn} ${styles.activeState}`}><svg viewBox="0 0 24 24"><path d="M12,5 v14 M5,12 h14"></path></svg></div>
                            <div className={styles.btn}><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7"></circle><circle cx="12" cy="12" r="3"></circle></svg></div>
                            <div className={styles.btn}><svg viewBox="0 0 24 24"><path d="M9,7 l6,5 l-6,5"></path></svg></div>
                        </div>
                    </div>

                    <div className={styles.dataSection}>
                        <div className={styles.displayCluster}>
                            <div className={styles.displayModule}>
                                <span className={styles.tLabel}>frequency</span>
                                <div className={styles.valueGroup}>
                                    <span className={styles.tValue}>440.0</span>
                                    <span className={styles.valueUnit}>hz</span>
                                </div>
                            </div>
                            <div className={styles.displayModule}>
                                <span className={styles.tLabel}>amplitude</span>
                                <div className={styles.valueGroup}>
                                    <span className={styles.tValue}>-12</span>
                                    <span className={styles.valueUnit}>db</span>
                                </div>
                            </div>
                        </div>

                        <div>
                            <span className={styles.tLabel}>channel mix</span>
                            <div className={styles.faderGroup}>
                                {[0, 1, 2, 3].map((idx) => (
                                    <div key={idx} className={styles.faderTrackContainer}>
                                        <div className={styles.faderTrack} ref={(el) => faderTrackRefs.current[idx] = el}>
                                            <div className={styles.faderKnob} ref={(el) => faderKnobRefs.current[idx] = el}></div>
                                        </div>
                                        <span className={styles.tMono}>CH{idx + 1}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className={styles.systemCodes}>
                            {[['SEQ','A1'], ['MOD','04'], ['ENV','ON'], ['FLT','LP'], ['CLK','INT'], ['VCA','LIN'], ['LFO','SIN'], ['OUT','M1']].map(([l, v], i) => (
                                <div key={i} className={styles.codeLine}><span className={styles.tMono}>{l}</span><span className={styles.tMono}>{v}</span></div>
                            ))}
                        </div>
                    </div>

                    <div className={styles.masterSection}>
                        <div className={styles.masterTop}>
                            <div className={styles.dialContainer}>
                                <span className={styles.tLabel}>master volume</span>
                                <div className={styles.dialAssembly}>
                                    <div className={styles.dialMoat}>
                                        <div className={styles.dial} ref={dialRef}>
                                            <div className={styles.dialIndicator}></div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className={styles.displayModule} style={{ alignItems: 'center', marginTop: '16px' }}>
                                <span className={styles.tLabel}>param</span>
                                <span className={styles.tMono} style={{ fontSize: '14px', color: 'var(--ink-primary)' }}>P-08</span>
                            </div>
                        </div>

                        <div className={styles.masterBottom}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <span className={styles.tLabel}>power</span>
                                <div 
                                    className={`${styles.powerToggle} ${powerOn ? styles.on : ''}`} 
                                    onClick={() => setPowerOn(!powerOn)}
                                >
                                    <div className={styles.powerToggleTrack}></div>
                                    <div className={styles.powerToggleKnob}></div>
                                </div>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'flex-end' }}>
                                <span className={styles.tLabel}>exec</span>
                                <div className={styles.bigRecordBtn}>
                                    <svg width="18" height="18" viewBox="0 0 24 24"><circle cx="12" cy="12" r="6" fill="var(--accent-red)"></circle></svg>
                                </div>
                            </div>
                            <span className={styles.tModel} style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)', marginBottom: '4px' }}>TGR-SERIES</span>
                        </div>
                    </div>

                    <div className={styles.lcdPanel} style={{ gridColumn: '1 / -1' }}>
                        <span className={styles.tLabel} style={{ marginBottom: '10px', display: 'block' }}>signal monitor</span>
                        <div className={`${styles.sigCard} ${recording ? '' : styles.idle}`}>
                            <div className={styles.sigHud}>
                                <div className={styles.sigRadial}>
                                    <div className={styles.sigRadialTrack}></div>
                                    <canvas ref={radialCvsRef} width="80" height="80" style={{ position: 'absolute', top: 0, left: 0 }}></canvas>
                                    <div className={styles.sigPulse}></div>
                                    <button 
                                        className={styles.sigRecBtn} 
                                        onClick={() => {
                                            if (!recording) startTimeRef.current = Date.now();
                                            setRecording(!recording);
                                            setSigStatus(recording ? 'IDLE // STORED' : 'LINK_ESTABLISHED');
                                        }}
                                    ></button>
                                </div>
                            </div>
                            <div className={styles.sigWaveSection}>
                                <span className={styles.sigWaveLabel}>LIVE_SIGNAL // 44.1KHZ</span>
                                <div className={styles.sigWaveWrap} ref={waveWrapRef}>
                                    <canvas ref={waveCvsRef}></canvas>
                                </div>
                            </div>
                            <div className={styles.sigStatus}>
                                <div className={styles.sigStatBlock}>
                                    <span className={styles.sigStatLabel}>ELAPSED</span>
                                    <span className={styles.sigStatVal}>{sigTime}</span>
                                </div>
                                <div className={styles.sigStatBlock}>
                                    <span className={styles.sigStatLabel}>CH</span>
                                    <span className={`${styles.sigStatVal} ${styles.sigStatSm}`}>{sigStatus}</span>
                                </div>
                            </div>
                        </div>
                        <div className={styles.lcdControls}>
                            {['freq', 'env', 'spec', 'lvl'].map(m => (
                                <button 
                                    key={m} 
                                    className={`${styles.lcdBtn} ${activeMode === m ? styles.activeLcd : ''}`}
                                    onClick={() => setActiveMode(m)}
                                >{m.toUpperCase()}</button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
