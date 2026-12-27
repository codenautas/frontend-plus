import * as React from "react";
import * as ReactDOM from "react-dom";
import type * as ReactDOMClient from "react-dom/client";
import {
    FocusEvent,
    useEffect, useState,
} from "react";

import {
    Alert, AppBar, Autocomplete,
    Button,
    Checkbox, CircularProgress,
    FormControl, FormControlLabel,
    IconButton,
    List, ListItemButton, ListItemText,
    MenuItem,
    Select, SelectChangeEvent, SvgIcon, SwipeableDrawer,
    TextField, TextFieldVariants, Toolbar, Typography,
} from "@mui/material";

import { myIcons } from "./my-icons";
import { strict as likeAr, beingArray } from "like-ar";
import * as JSON4all from "json4all";
import * as BestGlobals from "best-globals";

////// BACKEND-PLUS partial interfaces
export interface FieldDefinition {
    name: string
    typeName: 'text'|'decimal'|'boolean'|'date'|'bigint'
    title: string
    nullable: boolean
    allowEmptyText: boolean
    allow: {
        update: boolean
    }
    references: string
    suggestingKeys: string[]
}

export interface TableDefinition {
    fields: FieldDefinition[]
    primaryKey: string[]
}

export type RecordStatus = 'new'|'update'
export type FixedFields = {fieldName:string, value:FieldTypes}[]
export interface BEAPI {
    table_structure: (params:{
        table: string
    }) => Promise<TableDefinition>
    table_data: <T extends RowType>(params:{
        table: string,
        fixedFields: FixedFields,
        paramfun: {}
    }) => Promise<T[]>
    table_record_save: (params:{
        table: string,
        primaryKeyValues: FieldTypes[],
        newRow: RowType,
        oldRow: RowType,
        status: RecordStatus
    }) => Promise<{row: RowType}>
    option_lists: (params:{
        table: string
    }) => Promise<OptionsInfo>
}

export interface Connector {
    ajax: BEAPI
}

export interface AddrParams {
    table: string
    ff: Record<string, FieldTypes> | FixedFields
}

////// END-BACKEND partial interfaces

export const ICON = likeAr(myIcons).map(svgText=> () =>
    <SvgIcon><path d={svgText}/></SvgIcon>
).plain();

const SEPARATOR_STR = '⸻⸻'

export function MenuH(props:Readonly<{title:string, rightTitle?:string, mobile:boolean, onMobile:(mobile:boolean)=>void}>){
    const [menuOpened, setMenuOpened] = useState(false);
    return <>
        <AppBar position="static">
            <Toolbar>
                <IconButton color="inherit" onClick={()=>setMenuOpened(true)}><ICON.Menu aria-label="menu"/></IconButton>
                <Typography flexGrow={2}>
                    {props.title}
                </Typography>
                <Typography>
                    {props.rightTitle}
                </Typography>
                {props.mobile
                    ? <IconButton color="inherit" onClick={_ => props.onMobile(false)}><ICON.MobileFriendlyRounded/></IconButton>
                    : <IconButton color="inherit" onClick={_ => props.onMobile(true )}><ICON.ComputerRounded/></IconButton>
                }
                <IconButton color="inherit" onClick={()=>{window.location.href="./menu"}}><ICON.ExitToApp/></IconButton>
            </Toolbar>
        </AppBar>
        <SwipeableDrawer
            open={menuOpened}
            onClose={()=>setMenuOpened(false)}
            onOpen={()=>setMenuOpened(true)}
        >
            <div
                role="presentation"
                onClick={()=>setMenuOpened(false)}
                onKeyDown={()=>setMenuOpened(false)}
            >
                <List>
                    <ListItemButton
                        onClick={()=>{
                            setMenuOpened(false);
                        }}
                    >
                        <ListItemText primary="administrar"
                            onClick={()=>{
                                window.location.href="./login"
                            }}
                        />
                    </ListItemButton>
               </List>
            </div>
        </SwipeableDrawer>
    </>
}

export function ifNotNullApply<T,U>(value:T|null,f:((value:T) => U)):U|null{
    return value == null ? null : f(value)
}

export function ComboBox(props:{
    key: string, value: string|null, valueOfNull: string|null, onChange: (newValue:null|string)=>void
    options: string[], label: string, freeSolo: boolean, disabled: boolean, helperText?: string, variant?:TextFieldVariants,
    className?:string, title?:string, mobile:boolean
    // sx?:SxProps<Theme>, inputProps?:InputBaseComponentProps
}){
    const [mobileKeyboardEditing, setMobileKeyboardEditing] = useState(false);
    const {key, value, valueOfNull, onChange, options, label, freeSolo, disabled, variant, className, title,
        mobile
        // sx, inputProps,
    } = props
    const checkError = (value:string|null) => !freeSolo && !options.includes(value as string);
    return !mobile || mobileKeyboardEditing ? <Autocomplete
        disablePortal
        key={key}
        value={value ?? ''}
        onChange={(_event: React.SyntheticEvent, newValue: string|null) => {
            const isNull = newValue != null && newValue !== ''
            const value = isNull ? newValue : valueOfNull;
            onChange(value);
            // if (!isNull) setMobileKeyboardEditing(false)
        }}
        onBlur={(event: FocusEvent<HTMLInputElement>) => {
            const newValue = event.target.value
            const isNull = newValue != null && newValue !== ''
            const value = isNull ? newValue : valueOfNull;
            onChange(value);
            // if (!isNull) setMobileKeyboardEditing(false)
        }}
        options={options}
        renderInput={(params) => <TextField {...params}
            required={true}
            error={checkError(value)}
            label={label}
            InputLabelProps={{shrink: value != null}}
            variant={variant}
            className={className}
        />}
        getOptionDisabled={value => value === SEPARATOR_STR}
        freeSolo={freeSolo}
        autoSelect={true}
        disabled={disabled}
        title={title}
    /> : <Select
        key={key}
        value={value ?? ''}
        onChange={(event: SelectChangeEvent<string>, _selectedItem: React.ReactNode) => {
            const newValue = event.target.value;
            const value = newValue != null && newValue !== '' ? newValue : valueOfNull;
            if (value == null || value === "") setMobileKeyboardEditing(true)
            else onChange(value);
        }}
        label={label}
        variant={variant}
        className={className}
        required={true}
        error={checkError(value)}
        disabled={disabled}
        title={title}
    >
        <MenuItem key={"$ keyboard $$$$!"} value={""}><ICON.KeyboardHideRounded/></MenuItem>
        {options.map((o,i)=> <MenuItem key={o+"$$$$$"+i} value={o} disabled={o === SEPARATOR_STR}>{o}</MenuItem>)}
    </Select>
}

export type FieldTypes = null|string|boolean|number|BestGlobals.RealDate
export type RowType = Record<string, FieldTypes>

export function VerticalCardEditor(props:Readonly<{updatesToRow:RowType, originalRow:RowType, onRowChange: (row:RowType)=>void, tableDef:TableDefinition, lists:(name:string, row:RowType)=>string[], forEdit:boolean,
    mobile:boolean
}>){
    const {updatesToRow, originalRow, tableDef, lists, mobile} = props;
    const fieldsDef = tableDef.fields;
    const variant:TextFieldVariants = "standard";
    const newRow = {...originalRow, ...updatesToRow};
    console.log('**************')
    console.log(JSON.stringify(newRow))
    return <>
        {fieldsDef.map((fd) => { // eslint-disable-line complexity
            const {name, typeName, title, allow} = fd;
            const editable = !!allow?.update && props.forEdit;
            const key = "renglon-" + name;
            const makeChange = (newValue: FieldTypes) => {
                const newUpdatesToRow = {...updatesToRow}
                if (BestGlobals.sameValue(newValue, originalRow[name] ?? null)){
                    delete newUpdatesToRow[name];
                } else {
                    newUpdatesToRow[name] = newValue;
                }
                props.onRowChange(newUpdatesToRow);
            }
            const isValueUpdated = name in updatesToRow;
            const value = (isValueUpdated ? updatesToRow[name] : originalRow[name]) ?? null;
            const originalValue = originalRow[name] ?? null;
            const toolTip = isValueUpdated ? 'ANTES: ' + originalValue : '';
            const classUpdated = isValueUpdated ? "bp-field-changed" : "bp-field-unchanged"
            switch(typeName){
                case 'boolean':
                    return <FormControlLabel control={
                        <Checkbox
                            key={key}
                            checked={!!value}
                            onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                                makeChange(event.target.checked);
                            }}
                            disabled={!editable}
                            name={title}
                        />
                    } label={name}
                    className={classUpdated}
                    />;
                case 'date':
                    return <TextField
                        key={key}
                        value={value == null ? '' : (value as BestGlobals.RealDate)?.toYmd?.()}
                        onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                            makeChange(ifNotNullApply(event.target.value, BestGlobals.date.iso));
                        }}
                        type="date"
                        InputLabelProps={{ shrink: true }}
                        label={title}
                        disabled={!editable}
                        title={toolTip}
                        variant={variant}
                        className={classUpdated}
                    />
                case 'decimal':
                case 'bigint':
                    return <TextField
                        key={key}
                        // value={ifNotNullApply(value, Number)}
                        value={value == null ? '' : value}
                        onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                            makeChange(ifNotNullApply(event.target.value, Number));
                        }}
                        type="number"
                        InputLabelProps={{ shrink: value != null }}
                        label={title}
                        disabled={!editable}
                        title={toolTip}
                        variant={variant}
                        className={classUpdated}
                    />
                default: {
                    const options = lists(name, newRow) ?? [];
                    // @ts-expect-error value can be not string
                    if (value != null && !options.includes(value)) { options.unshift(value) }
                    return <ComboBox
                        key={key}
                        value={value as string}
                        onChange={(value: string|null) => {
                            makeChange(value);
                        }}
                        valueOfNull={!fd.nullable && fd.allowEmptyText ? '' : null}
                        options={options}
                        label={title!}
                        disabled={!editable}
                        freeSolo={!fd.references}
                        variant={variant}
                        title={toolTip}
                        className={classUpdated}
                        mobile={mobile}
                    />
                }
            }
        })}
    </>
}

export type OptionsInfo = {chained?: RowType, relations?:Record<string, string[]>, tables?:Record<string, Record<string, RowType>>}

export type GenericFieldProperties = {
    fd:FieldDefinition, value:FieldTypes, forEdit:boolean, originalValue:FieldTypes, isValueUpdated:boolean,
    mobile:boolean, makeChange:(value:FieldTypes)=>void, getOptions:()=>string[]
}

export function GenericField(props:Readonly<GenericFieldProperties>){ // eslint-disable-line complexity, sonarjs/cognitive-complexity
    const variant = "standard";
    const {fd, value, originalValue, isValueUpdated, mobile, makeChange} = props;
    const {name, typeName, title, allow} = fd;
    const editable = !!allow?.update && props.forEdit;
    const key = "renglon-" + name;
    const toolTip = isValueUpdated ? 'ANTES: ' + originalValue : '';
    const classUpdated = isValueUpdated ? "bp-field-changed" : "bp-field-unchanged"
    switch (typeName) {
        case 'boolean':
            return <FormControlLabel control={
                <Checkbox
                    key={key}
                    checked={!!value}
                    onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                        makeChange(event.target.checked);
                    }}
                    disabled={!editable}
                    name={name}
                />
            } label={title}
            className={`fp-fieldname-${name} ${classUpdated}`}
            />;
        case 'date':
            return <TextField
                key={key}
                className={`fp-fieldname-${name} ${classUpdated}`}
                value={value == null ? '' : (value as BestGlobals.RealDate)?.toYmd?.()}
                onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                    makeChange(ifNotNullApply(event.target.value, BestGlobals.date.iso));
                }}
                type="date"
                InputLabelProps={{ shrink: true }}
                label={title}
                disabled={!editable}
                title={toolTip}
                variant={variant}
            />
        case 'decimal':
        case 'bigint':
            return <TextField
                key={key}
                className={`fp-fieldname-${name} ${classUpdated}`}
                value={value == null ? '' : value}
                onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                    makeChange(ifNotNullApply(event.target.value, Number));
                }}
                type="number"
                InputLabelProps={{ shrink: value != null }}
                label={title}
                disabled={!editable}
                title={toolTip}
                variant={variant}
            />
        default:
            if (typeName === 'text' && editable) {
                const options = props.getOptions()
                // @ts-expect-error value can be not string
                if (value != null && !options.includes(value)) { options.unshift(value) }
                return <ComboBox
                    key={key}
                    className={`fp-fieldname-${name} ${classUpdated}`}
                    value={value as string}
                    onChange={(value: string|null) => {
                        makeChange(value);
                    }}
                    valueOfNull={!fd.nullable && fd.allowEmptyText ? '' : null}
                    options={options}
                    label={title!}
                    disabled={!editable} // eslint-disable-line sonarjs/no-gratuitous-expressions
                    freeSolo={!fd.references}
                    variant={variant}
                    title={toolTip}
                    mobile={mobile}
                />
            } else {
                return <TextField
                    key={key}
                    className={`fp-fieldname-${name} ${classUpdated}`}
                    value={value as string}
                    onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                        makeChange(ifNotNullApply(event.target.value, Number));
                    }}
                    label={title!}
                    disabled={!editable}
                    variant={variant}
                    title={toolTip}
                />
            }
    }
}

export function CardVerticalDisplay(props:Readonly<{fieldsProps:GenericFieldProperties[]}>){
    const {fieldsProps} = props;
    return <>
        {fieldsProps.map(props =>
            <GenericField {...props}/>
        )}
    </>
}

export function CardEditorConnected(props:Readonly<{ // eslint-disable-line complexity
    table:string, fixedFields:FixedFields, conn:Connector,
    withMenu?:boolean,
    autoEdit?:boolean,
    startPosition?:number|0, // 0 es el último
    CardDisplay:(props:{fieldsProps:GenericFieldProperties[], optionsInfo:OptionsInfo}) => JSX.Element
}>){
    const {table, fixedFields, conn, withMenu, CardDisplay} = props;
    const fakeTableDef = {
        name: table,
        fields:[
        ] satisfies FieldDefinition[],
        primaryKey:[]
    }
    const [tableDef, setTableDef] = useState<TableDefinition>(fakeTableDef);
    const [updatesToRow, setUpdatesToRow] = useState<RowType>({});
    const [rows, setRows] = useState<RowType[]>([]);
    const [originalRow, setOriginalRow] = useState<RowType>({});
    const [editing, setEditing] = useState(props.autoEdit ?? false);
    const [optionsInfo, setOptionsInfo] = useState<OptionsInfo>({chained: {}, relations: {}, tables:{}});
    const [dirty, setDirty] = useState(false);
    const [error, setError] = useState<Error|null>(null);
    const [saving, setSaving] = useState(false);
    const [primaryKeyValues, setPrimaryKeyValues] = useState<FieldTypes[]>([])
    const [message, setMessage] = useState("");
    const [position, setPosition] = useState<number>(props.startPosition ?? 0);
    const [count, setCount] = useState(0);
    const [status, setStatus] = useState<RecordStatus>('update');
    const [mobile, setMobile] = useState(window.navigator.maxTouchPoints > 2);
    const [changeCount, setChangeCount] = useState(0);
    const getPrimaryKeyValues = (tableDef:TableDefinition, row:RowType) => tableDef.primaryKey.map(fn => row[fn]);
    const setRowsAndPosition = (tableDef:TableDefinition, rows:RowType[], position:number, status:'new'|'update', circular: boolean)=>{ // eslint-disable-line sonarjs/cognitive-complexity
        setDirty(false);
        setSaving(false);
        setCount(rows.length);
        if (rows.length === 0) {
            status = 'new';
        }
        /* eslint-disable sonarjs/no-nested-conditional */
        const pos = status === 'new' ? rows.length + 1
            : circular ? ((position - 1) % rows.length + rows.length) % rows.length + 1
            : position > rows.length ? rows.length
            : position < 1 ? 1
            : position;
        /* eslint-enable sonarjs/no-nested-conditional */
        setPosition(pos);
        const row = status === 'new' ? beingArray(tableDef.fields).build(fd => ({[fd.name]:null})).plain() : rows[pos - 1];
        if (status === 'new') {
            setRows([...rows, row]);
        } else {
            setRows(rows);
        }
        setPrimaryKeyValues(getPrimaryKeyValues(tableDef, row));
        setUpdatesToRow({});
        setOriginalRow(row);
        if (status === 'new') setEditing(true);
        else if (!props.autoEdit) setEditing(false);
        setStatus(status)
    }
    useEffect(() => {
        setTableDef(fakeTableDef)
        setUpdatesToRow({});
        setOriginalRow({});
        const firstPromise = conn.ajax.table_structure({table}).then(tableDef=>{setTableDef(tableDef); return tableDef})
        Promise.all([
            firstPromise,
            conn.ajax.table_data({table, fixedFields, paramfun:{}}).then(async function(rows){
                return firstPromise.then((tableDef:TableDefinition)=>{
                    setRowsAndPosition(tableDef, rows, position, 'update', true)
                })
            }),
            conn.ajax.option_lists({table}).then(setOptionsInfo),
        ]).catch(setError);
        return () => {
            console.log('saliendo de la ficha')
        };
    }, [table, JSON.stringify(fixedFields)]);
    useEffect(()=>{
        if (saving) {
            setSaving(false);
            conn.ajax.table_record_save({
                table,
                primaryKeyValues,
                newRow:updatesToRow,
                oldRow:originalRow,
                status
            }).then((result)=>{
                const newRow = result.row;
                const newRows = rows.map(r => r === originalRow ? newRow : r);
                setRowsAndPosition(tableDef, newRows, position, 'update', false)
            }).catch(function(err){
                setMessage(err.message);
            });
        }
    }, [saving])
    console.log("===============");
    console.log(JSON.stringify(updatesToRow))
    const lists = (name:string, row:RowType) => { // eslint-disable-line complexity
        let info = optionsInfo?.chained?.[name] ?? [];
        // @ts-expect-error
        const fieldDef:FieldDefinition = tableDef.field[name]!
        for (const key of fieldDef.suggestingKeys ?? []) {
            // @ts-expect-error
            info = info[row[key]] ?? []
        }
        const result: string[] = [
            ...(Array.isArray(info) && info.length ? info : []),
            ...(Array.isArray(info) && info.length && optionsInfo?.relations?.[name] ? [SEPARATOR_STR] : []),
            ...(optionsInfo?.relations?.[name] ?? [])
        ]
        console.log("------------", name);
        console.log(JSON.stringify(row));
        console.log(JSON.stringify(info));
        console.log(JSON.stringify(result));
        return result;
    }
    const onRowChange=function(row:RowType){
        setChangeCount(x => x+1)
        const dirty = Object.keys(row).length > 0;
        setDirty(dirty);
        setUpdatesToRow(row);
    }
    return <>
        {withMenu ? <MenuH title="Renglón" rightTitle={(changeCount || '').toString()} mobile={mobile} onMobile={setMobile}/> : null }
        <div style={{display: error == null ? "none" : "unset"}}>
            <Alert icon={<ICON.ErrorOutlineRounded/>} severity="error">
            {error?.message}
            </Alert>
        </div>
        <FormControl
            component="form"
            sx={{
                '& > :not(style)': { m: 1, width: '5ch' },
            }}
            noValidate
            autoComplete="off"
        >
            <Button disabled = { dirty || status === 'new' || count <= 1} onClick={_ =>{ setRowsAndPosition(tableDef, rows, position && position - 1, 'update', false)} }><ICON.KeyboardArrowUp/></Button>
            <Typography>{position == null ? 'NO' : position + '/' + count }</Typography>
            <Button disabled = { dirty || status === 'new' || count <= 1} onClick={_ =>{ setRowsAndPosition(tableDef, rows, position && position + 1, 'update', false)} }><ICON.KeyboardArrowDown/></Button>
            { props.autoEdit ? null :
                <Button disabled = { status === 'new' || editing } title={"Editar"} onClick={_ => setEditing(true) }>
                    { dirty ? <ICON.Redo/> : <ICON.Edit/>}
                </Button>
            }
            <Button disabled = { dirty || status === 'new' } title={"Agregar"} onClick={_ =>{ setRowsAndPosition(tableDef, rows, 0, 'new', false)} }><ICON.AddCircleOutlineRounded/></Button>
            { dirty && (!editing || props.autoEdit) ?
                <Button color="error" title={"Undo"} onClick={_ =>{ onRowChange(originalRow); setSaving(true);  } }><ICON.Undo/></Button>
            : null}
        </FormControl>
        <FormControl
            key={JSON4all.toUrl(primaryKeyValues)}
            component="form"
            sx={{
                '& > :not(style)': { m: 1, width: '25ch' },
            }}
            noValidate
            autoComplete="off"
        >
            {(()=>{
                const forEdit = !saving && editing;
                const fieldsDef = tableDef.fields;
                const newRow = {...originalRow, ...updatesToRow};
                console.log('=============')
                console.log(JSON.stringify(newRow))
                const fieldsProps = fieldsDef.map((fd) => {
                    const {name} = fd;
                    const makeChange = (newValue: FieldTypes) => {
                        const newUpdatesToRow = {...updatesToRow}
                        if (BestGlobals.sameValue(newValue, originalRow[name] ?? null)){
                            delete newUpdatesToRow[name];
                        } else {
                            newUpdatesToRow[name] = newValue;
                        }
                        onRowChange(newUpdatesToRow);
                    }
                    const isValueUpdated = name in updatesToRow;
                    const value = (isValueUpdated ? updatesToRow[name] : originalRow[name]) ?? null;
                    const originalValue = originalRow[name] ?? null;
                    return {fd, value, forEdit, originalValue, isValueUpdated, mobile, makeChange, getOptions:()=>lists(name, newRow) ?? []}
                });
                return <CardDisplay fieldsProps={fieldsProps} optionsInfo={optionsInfo}/>
            })()}
            <div style={{display: "flex", flexDirection: "row", justifyContent: "space-between"}}>
                { props.autoEdit ? null :
                <Button
                    key={"$ button cancel"}
                    onClick={() => setEditing(false)}
                    disabled={!(editing && dirty && !saving)}
                    startIcon={<ICON.Cancel/>}
                    color="error"
                >
                    cancel
                </Button>}
                <Button
                    key={"$ button save"}
                    startIcon={saving ? <CircularProgress size={20} /> : <ICON.Save/>}
                    disabled={!dirty || saving}
                    onClick={()=>{
                        setSaving(true);
                    }}
                >
                    {saving ? 'Guardando' : dirty ? 'Guardar' : 'Guardado' /* eslint-disable-line sonarjs/no-nested-conditional */}
                </Button>
            </div>
        </FormControl>
        <Typography>{message}</Typography>
    </>
}

class CaptureError extends React.Component<
    {children:React.ReactNode},
    {hasError:boolean, error:Error|{message:string}, info?:React.ErrorInfo}
>{
    constructor(props:{children:React.ReactNode}) {
        super(props);
        this.state = { hasError: false, error:{message:''} };
    }
    override componentDidCatch(error:Error, info:React.ErrorInfo){
        if (localStorage.skipErrorCapture) {
            console.error("localStorage.skipErrorCapture=true. Error");
            console.error(error);
            return;
        }
        this.setState({ hasError: true , error, info });
    }
    override render(){ // eslint-disable-line sonarjs/function-return-type
        if(this.state.hasError){
            try {
                const {componentStack, ...rest} = JSON.parse(this.state.error.message);
                return <>
                    <Typography>Hubo un problema en la programación del despliegue de pantalla.</Typography>
                    <Typography>Error detectado:</Typography>
                    <pre>{componentStack}</pre>
                    <Typography>{JSON.stringify(rest)}</Typography>
                    <Typography>{JSON.stringify(this.state.info)}</Typography>
                </>;
            } catch {
                return <>
                    <Typography>Hubo un problema en la programación del despliegue de pantalla.</Typography>
                    <Typography>Error detectado:</Typography>
                    <Typography>{this.state.error.message}</Typography>
                    <Typography>{JSON.stringify(
                        // @ts-expect-error stack is not always present
                        this.state.error.stack
                    )}</Typography>
                </>
            }
        }
        return this.props.children;
    }
}

// en el navegador react-dom/client no se puede requerir (require-bro busca "client"),
// pero el ReactDOM global (UMD de React 18) incluye createRoot
const ReactDOMWithClient: typeof ReactDOM & typeof ReactDOMClient = ReactDOM as typeof ReactDOM & typeof ReactDOMClient;

let currentReactRoot: ReactDOMClient.Root | null = null;

export function unmountConnectedApp(){
    if (currentReactRoot != null) {
        // el contenedor puede estar fuera del documento (si backend-plus hizo innerHTML='' en un ancestro)
        // pero conserva sus nodos, así que React lo puede desmontar sin errores
        currentReactRoot.unmount();
        currentReactRoot = null;
    }
}

function mountInLayout(layout: HTMLElement, element: JSX.Element){
    unmountConnectedApp();
    layout.innerHTML="";
    const container = document.createElement('div');
    layout.appendChild(container);
    const root = ReactDOMWithClient.createRoot(container);
    currentReactRoot = root;
    // flushSync para que quede dibujado al volver, como hacía ReactDOM.render
    ReactDOM.flushSync(() => root.render(element));
}

export function renderConnectedApp(
    conn:Connector,
    addrParams:AddrParams,
    layout: HTMLElement,
    ConnectedApp: (props:{table: string, fixedFields:FixedFields, conn:Connector}) => JSX.Element
){
    let fixedFields:FixedFields;
    if (Array.isArray(addrParams.ff)) {
        fixedFields = addrParams.ff;
    } else {
        fixedFields = likeAr(addrParams.ff).map(function(value, key){ return {fieldName:key, value:value}; }).array();
    }
    if (!conn.ajax.option_lists) {
        throw new Error("falta conn.ajax.option_lists en renderCardEditor");
    }
    mountInLayout(layout,
        <CaptureError>
            <ConnectedApp table={addrParams.table} fixedFields={fixedFields} conn={conn}/>
        </CaptureError>
    )
}

export function renderCardEditor(
    conn:Connector,
    addrParams:AddrParams,
    layout: HTMLElement,
    opts?:{withMenu: boolean}
){
    const {withMenu} = opts || {};
    renderConnectedApp(conn, addrParams, layout,
        ({table, fixedFields, conn}) => CardEditorConnected({table, fixedFields, conn, CardDisplay:CardVerticalDisplay, withMenu})
    )
}

export function renderCardEditorLegacy(
    conn:Connector,
    addrParams:AddrParams,
    layout: HTMLElement
){
    let fixedFields:FixedFields;
    if (Array.isArray(addrParams.ff)) {
        fixedFields = addrParams.ff;
    } else {
        fixedFields = likeAr(addrParams.ff).map(function(value, key){ return {fieldName:key, value:value}; }).array();
    }
    if (!conn.ajax.option_lists) {
        throw new Error("falta conn.ajax.option_lists en renderCardEditor");
    }
    mountInLayout(layout,
        <CaptureError>
            <CardEditorConnected table={addrParams.table} fixedFields={fixedFields} conn={conn} CardDisplay={CardVerticalDisplay}/>
        </CaptureError>
    )
}
