async function preprocess(usercode) {
    window.flow = [];
    const ifr = document.querySelector("iframe");
    const vars = await new Promise(resolve => {
        ifr.srcdoc = `
        <body>
            <script>
                const wkeysBefore = Object.keys(window);
            </script>
            <script>${usercode}</script>
            <script>
                const wkeysAfter = Object.keys(window);
                const variables = [...new Set(wkeysAfter).difference(new Set(wkeysBefore))];
                window.variables = variables;
            </script>
        </body>`
        ifr.onload = () => {
            resolve(ifr.contentWindow.variables);
        }
    });

    for (const v of vars) {
        Object.defineProperty(window, v, {
            set(value) {
                if (window.flow.length === 0) {
                    for (const vari of vars) {
                        if (typeof window[vari] !== "function") continue;
                        const temp = window[vari];
                        window[vari] = function (...args) {
                            window.flow.push({
                                line: getCallerLine(),
                                key: vari,
                                value: `(${args.map(a => a instanceof Array ? "Array" : a)})`,
                                behavior: "call",
                                variables: [
                                    ...window.flow.at(-1).variables.map(arr => [...arr]),
                                    {
                                        key: vari, 
                                        value: `(${args.map(a => a instanceof Array ? "Array" : a)})`,
                                        behavior: "call"
                                    }
                                ]
                            })
                            const returnValue = temp(...args);
                            if (returnValue != null){
                                window.flow.push({
                                    line: getCallerLine(),
                                    key: `${vari}(${args.map(a => a instanceof Array ? "Array" : a)})`,
                                    value: returnValue,
                                    behavior: "return",
                                    variables: [
                                        ...window.flow.at(-1).variables.map(arr => [...arr]),
                                        {
                                            key: `${vari}(${args.map(a => a instanceof Array ? "Array" : a)})`, 
                                            value: returnValue, 
                                            behavior: "return"
                                        }
                                    ]
                                })
                            }
                            return returnValue;
                        }
                    }
                }
                this[`_${v}`] = value;
                if (value instanceof Array) {
                    this[`_${v}__get`] = Array.from({length: value.length}).fill(NaN);
                    this[`_${v}__set`] = Array.from({length: value.length}).fill(NaN);
                    value._push = value.push;
                    value.push = (...args) => {
                        const i = value._push(...args) - 1;
                        value["_" + i] = value[i];
                        this[`_${v}__get`].push(NaN);
                        this[`_${v}__set`].push(window.flow.length);
                        Object.defineProperty(value, i, {
                            get() {
                                if (isNaN(window[`_${v}__get`][i])) window[`_${v}__get`][i] = window.flow.length;
                                if (window.flow.at(-1)?.line === getCallerLine()) {
                                    window.flow.at(-1)?.variables.push({
                                        key: `${v}#${i}`, 
                                        value: arrayCopy(value["_" + i]), 
                                        behavior: "get"
                                    })
                                }
                                else {
                                    window.flow.push({
                                        line: getCallerLine(),
                                        key: v,
                                        value: arrayCopy(value["_" + i]),
                                        behavior: "get",
                                        variables: [
                                            ...vars.map(vv => ({
                                                key: vv,
                                                value: arrayCopy(window[`_${vv}`]), 
                                                behavior: vv === v ? "get" : ""
                                            })),
                                            {
                                                key: `${v}#${i}`, 
                                                value: arrayCopy(value["_" + i]), 
                                                behavior: "get"
                                            }
                                        ]
                                    });
                                }

                                return value["_" + i];
                            },
                            set(val) {
                                if (isNaN(window[`_${v}__set`][i])) window[`_${v}__set`][i] = window.flow.length;
                                value["_" + i] = val;
                                if (window.flow.at(-1)?.line === getCallerLine()) {
                                    window.flow.at(-1)?.variables.push({
                                        key: `${v}#${i}`, 
                                        value: arrayCopy(value["_" + i]), 
                                        behavior: "set"
                                    })
                                    const varInfo = window.flow.at(-1)?.variables.find(vari => vari.key === v)
                                    if (varInfo) varInfo.value = arrayCopy(value);
                                }
                                else {
                                    window.flow.push({
                                        line: getCallerLine(),
                                        key: v,
                                        value: arrayCopy(value["_" + i]),
                                        behavior: "set",
                                        variables: [
                                            ...vars.map(vv => ({
                                                key: vv,
                                                value: window[`_${vv}`], 
                                                behavior: vv === v ? "set" : ""
                                            })),
                                            {
                                                key: `${v}#${i}`, 
                                                value: arrayCopy(value["_" + i]), 
                                                behavior: "set"
                                            }
                                        ]
                                    });
                                }
                            },
                            enumerable: true,
                            configurable: true,
                        })
                    }
                    for (let i = 0; i < value.length; i++) {
                        value["_" + i] = value[i];
                        Object.defineProperty(value, i, {
                            get() {
                                if (isNaN(window[`_${v}__get`][i])) window[`_${v}__get`][i] = window.flow.length;
                                if (window.flow.at(-1)?.line === getCallerLine()) {
                                    window.flow.at(-1)?.variables.push({
                                        key: `${v}#${i}`, 
                                        value: arrayCopy(value["_" + i]), 
                                        behavior: "get"
                                    })
                                }
                                else {
                                    window.flow.push({
                                        line: getCallerLine(),
                                        key: v,
                                        value: arrayCopy(value["_" + i]),
                                        behavior: "get",
                                        variables: [
                                            ...vars.map(vv => ({
                                                key: vv,
                                                value: arrayCopy(window[`_${vv}`]), 
                                                behavior: vv === v ? "get" : ""
                                            })),
                                            {
                                                key: `${v}#${i}`, 
                                                value: arrayCopy(value["_" + i]), 
                                                behavior: "get"
                                            }
                                        ]
                                    });
                                }

                                return value["_" + i];
                            },
                            set(val) {
                                if (isNaN(window[`_${v}__set`][i])) window[`_${v}__set`][i] = window.flow.length;
                                value["_" + i] = val;
                                if (window.flow.at(-1)?.line === getCallerLine()) {
                                    window.flow.at(-1)?.variables.push({
                                        key: `${v}#${i}`, 
                                        value: arrayCopy(value["_" + i]), 
                                        behavior: "set"
                                    })
                                    const varInfo = window.flow.at(-1)?.variables.find(vari => vari.key === v)
                                    if (varInfo) varInfo.value = arrayCopy(value);
                                }
                                else {
                                    window.flow.push({
                                        line: getCallerLine(),
                                        key: v,
                                        value: arrayCopy(value["_" + i]),
                                        behavior: "set",
                                        variables: [
                                            ...vars.map(vv => ({
                                                key: vv,
                                                value: window[`_${vv}`], 
                                                behavior: vv === v ? "set" : ""
                                            })),
                                            {
                                                key: `${v}#${i}`, 
                                                value: arrayCopy(value["_" + i]), 
                                                behavior: "set"
                                            }
                                        ]
                                    });
                                }
                            },
                            enumerable: true,
                            configurable: true,
                        })
                    }
                }
                if (window.flow.at(-1)?.line === getCallerLine()) {
                    const row = window.flow.at(-1).variables.find(c => c.key === v)
                    row.behavior = "set";
                    row.value = arrayCopy(value);
                }
                else {
                    window.flow.push({
                        line: getCallerLine(),
                        key: v,
                        value: arrayCopy(window["_" + v]),
                        behavior: "set",
                        variables: vars.map(vv => ({
                            key: vv, 
                            value: arrayCopy(window[`_${vv}`]), 
                            behavior: vv === v ? "set" : ""
                        }))
                    });
                }
                this[`${v}__last_access`] = window.flow.length;
            },
            get() {
                if (window.flow.at(-1)?.line === getCallerLine()) {
                    const row = window.flow.at(-1).variables.find(c => (c.key.includes("#") ? c.key.slice(0, c.key.indexOf("#")) : c.key) === v)
                    row.behavior = row.behavior !== "" ? row.behavior : "get";
                }
                else {
                    window.flow.push({
                        line: getCallerLine(),
                        key: v,
                        value: arrayCopy(window["_" + v]),
                        behavior: "get",
                        variables: vars.map(vv => ({
                            key: vv, 
                            value: arrayCopy(window[`_${vv}`]), 
                            behavior: vv === v ? "get" : ""
                        }))
                    });
                }
                this[`${v}__last_access`] = window.flow.length;
                return this[`_${v}`];
            },
            configurable: true
        });
    }
    const script = document.createElement('script');
    const code = usercode 
        + `
        if (typeof settings !== "undefined"){
            window.settings = settings;
        }
        else {
            window.settings = undefined;
        }
        show(0)`;
    document.querySelector("#code").textContent = usercode
    script.textContent = code;
    document.body.appendChild(script);
    hljs.highlightElement(document.querySelector("#code"));
};
function arrayCopy(arr){
    if (!(arr instanceof Array)) return arr;
    const arr2 = [];
    for (let i = 0; i < arr.length; i++){
        arr2.push(arr["_" + i]);
    }
    return arr2;
}