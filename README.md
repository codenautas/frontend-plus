# frontend-plus

frontend for backend-plus


[![npm-version](https://img.shields.io/npm/v/frontend-plus.svg)](https://npmjs.org/package/frontend-plus)
[![downloads](https://img.shields.io/npm/dm/frontend-plus.svg)](https://npmjs.org/package/frontend-plus)
[![build](https://github.com/codenautas/frontend-plus/actions/workflows/build-and-test.yml/badge.svg)](https://github.com/codenautas/frontend-plus/actions/workflows/build-and-test.yml)
[![sonar](https://sonarcloud.io/api/project_badges/measure?project=codenautas_frontend-plus&metric=alert_status)](https://sonarcloud.io/summary/overall?id=codenautas_frontend-plus)
[![qa-control](https://github.com/codenautas/frontend-plus/actions/workflows/qa-control.yml/badge.svg)](https://github.com/codenautas/frontend-plus/actions/workflows/qa-control.yml)


language: ![English](https://raw.githubusercontent.com/codenautas/multilang/master/img/lang-en.png)
also available in:
[![Spanish](https://raw.githubusercontent.com/codenautas/multilang/master/img/lang-es.png)](LEEME.md)


Adds screens made with React and Material UI to a
[backend-plus](https://www.npmjs.com/package/backend-plus) application.



## Example

A screen is a React component. It receives `conn`, and `conn.ajax` has the server procedures:


```tsx
import * as React from "react";
import { useEffect, useState } from "react";
import { Connector, ICON, renderConnectedApp, unmountConnectedApp } from "frontend-plus";
import { AppBar, IconButton, Paper, Toolbar, Typography } from "@mui/material";

function MainScreen(props:{conn:Connector}){
    const [username, setUsername] = useState("");
    const [error, setError] = useState<Error|null>(null);
    useEffect(() => {
        props.conn.ajax.user_info().then(info => setUsername(info.username)).catch(setError);
    }, []);
    return <Paper>
        <AppBar position="static">
            <Toolbar>
                <IconButton color="inherit" onClick={() => {
                    unmountConnectedApp();
                    location.hash = "";
                }}><ICON.Menu/></IconButton>
                <Typography>{username}</Typography>
            </Toolbar>
        </AppBar>
        {error ? <Typography color="error">{error.message}</Typography> : null}
    </Paper>
}
```


Register it in `myOwn.wScreens` and render it with `renderConnectedApp`:


```tsx
// @ts-ignore myOwn is a backend-plus global
myOwn.wScreens.main = function main(addrParams:any){
    renderConnectedApp(
        // @ts-ignore
        myOwn as Connector,
        { ...addrParams },
        document.getElementById('total-layout')!,
        ({ conn }) => <MainScreen conn={conn}/>
    );
}
```


Declare your own procedures by extending the `BEAPI` interface:


```ts
declare module "frontend-plus" {
    interface BEAPI {
        user_info: () => Promise<{username:string}>
    }
}
```


## Install


```sh
$ npm install frontend-plus
```


## Main exports

name | use
-----|-----
`renderConnectedApp(conn, addrParams, layout, App)` | renders `App` inside `layout`, unmounting the previous screen. `App` receives `table`, `fixedFields` (taken from `addrParams.ff`) and `conn`. If rendering fails, the error is shown on the screen
`unmountConnectedApp()` | unmounts the current screen; call it before leaving for a screen that does not use frontend-plus
`ICON` | icons ready to use as components: `<ICON.Save/>`
`renderCardEditor(conn, addrParams, layout, {withMenu})` | renders a card to view and edit the records of a table
`CardEditorConnected` | the component of that card; `CardDisplay` defines how the fields are laid out
`GenericField` | a field of the card, according to its data type



## Including it from backend-plus

The application class must include the modules used in the browser.
React and Material UI go before the backend-plus ones; frontend-plus and your own screens go after them:


```ts
override clientIncludes(req:Request|null, opts:OptsClientPage):ClientModuleDefinition[]{
    return [
        { type: 'js', module: 'react', modPath: 'umd', fileDevelopment:'react.development.js', file:'react.production.min.js' },
        { type: 'js', module: 'react-dom', modPath: 'umd', fileDevelopment:'react-dom.development.js', file:'react-dom.production.min.js' },
        { type: 'js', module: '@mui/material', modPath: '../umd', fileDevelopment:'material-ui.development.js', file:'material-ui.production.min.js' },
        ...super.clientIncludes(req, opts),
        { type: 'js', src: 'adapt.js' },
        { type: 'js', src: 'lib/my-icons.js' },
        { type: 'js', module: 'frontend-plus', file:'frontend-plus.js' },
        { type: 'js', file: 'client/main-screen.js' },
    ];
}
```


`lib/my-icons.js` is part of frontend-plus. `adapt.js` is an application file (in `src/unlogged`)
that registers React DOM and Material UI under the names used to import them:


```js
window.require.definedModules["react-dom"] = window.ReactDOM;
window.require.definedModules["@mui/material"] = window.MaterialUI;
```


The application must also define an `option_lists` procedure (it receives `table`) that returns
the options for the text fields. It is mandatory: without it `renderConnectedApp` throws an error.


```ts
{
    action: 'option_lists',
    parameters: [{name:'table', typeName:'text'}],
    coreFunction: async function(_context: ProcedureContext){
        return { relations: { country: ['Argentina', 'Uruguay'] }, tables: {} };
    }
}
```


To show it in the menu, add an item in `getMenu` whose `menuType` is the name of the screen:


```ts
{ menuType: 'main', name: 'main' }
```


## License


[MIT](LICENSE)
