<!--multilang v0 es:LEEME.md en:README.md -->
# frontend-plus
<!--lang:es-->

frontend para backend-plus

<!--lang:en--]

frontend for backend-plus

[!--lang:*-->

<!-- cucardas -->
[![npm-version](https://img.shields.io/npm/v/frontend-plus.svg)](https://npmjs.org/package/frontend-plus)
[![downloads](https://img.shields.io/npm/dm/frontend-plus.svg)](https://npmjs.org/package/frontend-plus)
[![build](https://github.com/codenautas/frontend-plus/actions/workflows/build-and-test.yml/badge.svg)](https://github.com/codenautas/frontend-plus/actions/workflows/build-and-test.yml)
[![sonar](https://sonarcloud.io/api/project_badges/measure?project=codenautas_frontend-plus&metric=alert_status)](https://sonarcloud.io/summary/overall?id=codenautas_frontend-plus)
[![qa-control](https://github.com/codenautas/frontend-plus/actions/workflows/qa-control.yml/badge.svg)](https://github.com/codenautas/frontend-plus/actions/workflows/qa-control.yml)

<!--multilang buttons-->

idioma: ![castellano](https://raw.githubusercontent.com/codenautas/multilang/master/img/lang-es.png)
también disponible en:
[![inglés](https://raw.githubusercontent.com/codenautas/multilang/master/img/lang-en.png)](README.md)

<!--lang:es-->

Permite agregar pantallas hechas con React y Material UI a una aplicación
[backend-plus](https://www.npmjs.com/package/backend-plus).

<!--lang:en--]

Adds screens made with React and Material UI to a
[backend-plus](https://www.npmjs.com/package/backend-plus) application.

[!--lang:*-->

<!--lang:es-->

## Ejemplo

Una pantalla es un componente React. Recibe `conn`, y en `conn.ajax` están los procedimientos del servidor:

<!--lang:en--]

## Example

A screen is a React component. It receives `conn`, and `conn.ajax` has the server procedures:

[!--lang:*-->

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

<!--lang:es-->

Se registra en `myOwn.wScreens` y se dibuja con `renderConnectedApp`:

<!--lang:en--]

Register it in `myOwn.wScreens` and render it with `renderConnectedApp`:

[!--lang:*-->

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

<!--lang:es-->

Los procedimientos propios se declaran ampliando la interfaz `BEAPI`:

<!--lang:en--]

Declare your own procedures by extending the `BEAPI` interface:

[!--lang:*-->

```ts
declare module "frontend-plus" {
    interface BEAPI {
        user_info: () => Promise<{username:string}>
    }
}
```

<!--lang:es-->

## Instalación

<!--lang:en--]

## Install

[!--lang:*-->

```sh
$ npm install frontend-plus
```

<!--lang:es-->

## Principales exportaciones

nombre | uso
-------|-----
`renderConnectedApp(conn, addrParams, layout, App)` | dibuja `App` dentro de `layout`, desmontando la pantalla anterior. `App` recibe `table`, `fixedFields` (sale de `addrParams.ff`) y `conn`. Si falla el despliegue muestra el error en pantalla
`unmountConnectedApp()` | desmonta la pantalla actual; hay que llamarla antes de salir hacia una pantalla que no usa frontend-plus
`ICON` | íconos listos para usar como componentes: `<ICON.Save/>`
`renderCardEditor(conn, addrParams, layout, {withMenu})` | dibuja una ficha para ver y editar los registros de una tabla
`CardEditorConnected` | el componente de esa ficha; con `CardDisplay` se define cómo se distribuyen los campos
`GenericField` | un campo de la ficha, según su tipo de dato

<!--lang:en--]

## Main exports

name | use
-----|-----
`renderConnectedApp(conn, addrParams, layout, App)` | renders `App` inside `layout`, unmounting the previous screen. `App` receives `table`, `fixedFields` (taken from `addrParams.ff`) and `conn`. If rendering fails, the error is shown on the screen
`unmountConnectedApp()` | unmounts the current screen; call it before leaving for a screen that does not use frontend-plus
`ICON` | icons ready to use as components: `<ICON.Save/>`
`renderCardEditor(conn, addrParams, layout, {withMenu})` | renders a card to view and edit the records of a table
`CardEditorConnected` | the component of that card; `CardDisplay` defines how the fields are laid out
`GenericField` | a field of the card, according to its data type

[!--lang:*-->

<!--lang:es-->

## Inclusión desde backend-plus

En la clase de la aplicación hay que incluir los módulos que se usan en el navegador.
React y Material UI van antes que los de backend-plus; frontend-plus y las pantallas propias, después:

<!--lang:en--]

## Including it from backend-plus

The application class must include the modules used in the browser.
React and Material UI go before the backend-plus ones; frontend-plus and your own screens go after them:

[!--lang:*-->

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

<!--lang:es-->

`lib/my-icons.js` es parte de frontend-plus. `adapt.js` es un archivo de la aplicación (en `src/unlogged`)
que registra React DOM y Material UI con el nombre con el que se los importa:

<!--lang:en--]

`lib/my-icons.js` is part of frontend-plus. `adapt.js` is an application file (in `src/unlogged`)
that registers React DOM and Material UI under the names used to import them:

[!--lang:*-->

```js
window.require.definedModules["react-dom"] = window.ReactDOM;
window.require.definedModules["@mui/material"] = window.MaterialUI;
```

<!--lang:es-->

Además la aplicación tiene que definir un procedimiento `option_lists` (recibe `table`), que devuelve
las opciones para los campos de texto. Es obligatorio: si no existe, `renderConnectedApp` lanza un error.

<!--lang:en--]

The application must also define an `option_lists` procedure (it receives `table`) that returns
the options for the text fields. It is mandatory: without it `renderConnectedApp` throws an error.

[!--lang:*-->

```ts
{
    action: 'option_lists',
    parameters: [{name:'table', typeName:'text'}],
    coreFunction: async function(_context: ProcedureContext){
        return { relations: { country: ['Argentina', 'Uruguay'] }, tables: {} };
    }
}
```

<!--lang:es-->

Para que aparezca en el menú se agrega en `getMenu` un ítem cuyo `menuType` es el nombre de la pantalla:

<!--lang:en--]

To show it in the menu, add an item in `getMenu` whose `menuType` is the name of the screen:

[!--lang:*-->

```ts
{ menuType: 'main', name: 'main' }
```

<!--lang:es-->

## Licencia

<!--lang:en--]

## License

[!--lang:*-->

[MIT](LICENSE)
