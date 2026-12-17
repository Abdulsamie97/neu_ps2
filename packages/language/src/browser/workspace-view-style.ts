/**
 * @file workspace-view-style.ts
 * @brief Kompakte Explorer-, Reiter- und Kontextmenue-Gestaltung nach VS-Code-Konventionen.
 * @author Abdul
 */
export const WORKSPACE_VIEW_STYLE = `
.project-editor-shell{display:flex!important;min-width:0;min-height:0;overflow:hidden}
.project-editor-content{display:flex;flex:1;flex-direction:column;min-width:0;min-height:0;overflow:hidden}
.project-editor-content>.editor-stack,.project-editor-content>#monaco-editor-root{flex:1;min-height:0}
.project-activity{display:flex;flex:none;flex-direction:column;align-items:center;width:44px;background:var(--ps2-background);border-right:1px solid var(--ps2-border);padding-top:3px;box-sizing:border-box}
.project-icon{font:normal normal normal 16px/1 codicon!important;display:inline-flex;align-items:center;justify-content:center;flex:none;width:18px;height:18px;text-transform:none!important;-webkit-font-smoothing:antialiased}
.project-icon-button{display:inline-flex;align-items:center;justify-content:center;flex:none;width:24px;height:24px;min-height:0!important;padding:0!important;border:0!important;border-radius:4px!important;background:transparent!important;color:var(--ps2-muted)!important;cursor:pointer}
.project-icon-button:hover{background:var(--ps2-hover)!important;color:var(--ps2-text)!important}
.project-icon-button:focus-visible,.project-tree button:focus-visible,.project-tree summary:focus-visible{outline:1px solid #007fd4!important;outline-offset:-1px}
.project-activity>.project-icon-button{position:relative;width:42px;height:44px;border-radius:0!important;color:var(--ps2-muted)!important}
.project-activity>.project-icon-button .project-icon{font-size:24px!important;width:26px;height:26px}
.project-activity>.project-icon-button[aria-expanded=true]{color:var(--ps2-text)!important}
.project-activity>.project-icon-button[aria-expanded=true]::before{content:'';position:absolute;left:0;top:5px;bottom:5px;width:2px;background:var(--ps2-text)}
.project-explorer{display:flex;flex-direction:column;flex:none;width:220px;min-width:0;min-height:0;overflow:hidden;background:var(--ps2-background);color:var(--ps2-text);font:13px 'Segoe UI',Arial,sans-serif;text-transform:none}
.project-explorer[hidden]{display:none}
.project-explorer-header{display:flex;align-items:center;justify-content:space-between;min-height:35px;padding:0 10px 0 16px;border-bottom:1px solid var(--ps2-border);gap:6px}
.project-explorer-header h2{font:400 11px 'Segoe UI',Arial,sans-serif;margin:0;letter-spacing:0;color:var(--ps2-text);text-transform:uppercase}
.project-header-actions,.project-actions{display:flex;align-items:center;gap:1px}
.project-root-row{display:flex;align-items:center;min-height:25px;padding:0 6px 0 4px;background:var(--ps2-background);gap:2px}
.project-root-toggle{display:flex;align-items:center;gap:2px;flex:1;min-width:0;border:0!important;min-height:24px!important;border-radius:0!important;background:transparent!important;color:var(--ps2-text)!important;text-align:left;padding:0!important;font:600 11px 'Segoe UI',Arial,sans-serif!important}
.project-root-toggle span:last-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.project-actions{opacity:0;transition:opacity .1s}
.project-explorer:hover .project-actions,.project-explorer:focus-within .project-actions{opacity:1}
.project-tree{flex:1;min-height:0;overflow:auto;list-style:none!important;margin:0!important;padding:0 0 16px!important;font:13px 'Segoe UI',Arial,sans-serif!important;text-transform:none!important}
.project-tree[hidden]{display:none}
.project-tree ul{list-style:none!important;margin:0!important;padding-left:14px!important}
.project-tree li{margin:0!important;padding:0!important;min-width:0}
.project-tree button,.project-tree summary{display:flex;align-items:center;gap:4px;text-align:left;width:100%;box-sizing:border-box;border:0!important;border-radius:0!important;background:transparent;color:var(--ps2-text);font:13px 'Segoe UI',Arial,sans-serif!important;min-height:24px!important;height:24px;padding:0 8px 0 4px!important;cursor:pointer;list-style:none!important;text-transform:none!important;white-space:nowrap}
.project-tree summary::-webkit-details-marker{display:none}
.project-tree .project-file{padding-left:20px!important}
.project-tree summary:hover,.project-tree button:hover{background:var(--ps2-hover)!important}
.project-tree .project-name{min-width:0;overflow:hidden;text-overflow:ellipsis}
.project-tree button[aria-current=true]{background:var(--ps2-hover)!important;color:var(--ps2-text);outline:1px solid #007fd4;outline-offset:-1px}
.project-tree summary[data-selected=true]{background:var(--ps2-hover)}
.project-root-toggle.project-drop-target,.project-tree summary.project-drop-target{background:var(--ps2-selection)!important;outline:1px solid #007fd4;outline-offset:-1px}
.project-tree .project-file-icon{color:var(--ps2-info)}
.project-tree .project-entry-mark{margin-left:auto;color:var(--ps2-muted);font-size:10px!important}
.project-tree details[open]>summary .project-chevron{transform:rotate(90deg)}
.project-tabs{display:flex;flex-shrink:0;overflow:auto;background:var(--ps2-background);min-height:35px;max-width:100%;border-bottom:1px solid var(--ps2-border)}
.project-tabs[hidden]{display:none}
.project-tab{display:flex;align-items:center;flex:none;min-width:0;border-top:1px solid transparent;border-right:1px solid var(--ps2-border);padding-right:5px}
.project-tab[data-active=true]{border-top-color:#0078d4;background:var(--ps2-editor)}
.project-tabs [role=tab]{display:flex;align-items:center;gap:6px;flex-shrink:0;border:0!important;border-radius:0!important;background:transparent!important;color:var(--ps2-muted)!important;font:13px 'Segoe UI',Arial,sans-serif!important;padding:0 8px 0 12px!important;min-height:34px!important;text-transform:none!important}
.project-tabs [aria-selected=true]{color:var(--ps2-text)!important}
.project-tab-close{opacity:0}.project-tab:hover .project-tab-close,.project-tab:focus-within .project-tab-close,.project-tab[data-active=true] .project-tab-close{opacity:1}
.project-tabs button:focus-visible{outline:1px solid #007fd4;outline-offset:-1px}
.project-editor-content[data-editor-empty=true]>:not(.project-tabs):not(.project-empty){display:none!important}
.project-empty{display:flex;flex:1;align-items:center;justify-content:center;flex-direction:column;gap:10px;background:var(--ps2-editor);color:var(--ps2-text);font:13px 'Segoe UI',Arial,sans-serif}
.project-empty[hidden]{display:none!important}.project-empty p{margin:0 0 8px}.project-empty button{font:inherit}
.app-shell.has-editor-menubar{grid-template-rows:auto auto minmax(0,1fr) auto}
.editor-menubar{display:flex;flex:none;align-items:center;min-height:30px;overflow-x:auto;max-width:100%;padding:0 8px;background:var(--ps2-background);border-bottom:1px solid var(--ps2-border);scrollbar-width:thin}
.editor-menubar>button{flex:none;min-height:28px!important;border:0!important;border-radius:4px!important;padding:0 9px!important;background:transparent!important;color:var(--ps2-text)!important;font:13px 'Segoe UI',Arial,sans-serif!important;white-space:nowrap}
.editor-menubar>button:hover,.editor-menubar>button[aria-expanded=true]{background:var(--ps2-hover)!important;color:var(--ps2-text)!important}
.editor-menubar>button:focus-visible{outline:1px solid #007fd4;outline-offset:-1px}
.editor-menu-popup{max-height:calc(100vh - 12px);overflow:auto;min-width:275px}
.editor-menu-popup button:disabled{opacity:.45;cursor:default;background:transparent!important}
.editor-menu-check{flex:none;width:14px}.editor-menu-hint{margin-left:auto;padding-left:22px;color:var(--ps2-muted);font-size:11px}
.project-dialog.editor-info-dialog{width:min(680px,calc(100vw - 24px));max-height:85vh;overflow:hidden}
.project-dialog.editor-info-dialog[open]{display:flex;flex-direction:column}
.editor-info-dialog>h2,.editor-info-dialog>button{flex:none}
.editor-info-dialog h2{margin:0 0 16px;font-size:18px}.editor-info-dialog h3{margin:20px 0 10px;font-size:14px}
.editor-info-dialog section{min-height:0;overflow:auto;overflow-wrap:anywhere}.editor-info-dialog section p{margin:0 0 12px;color:var(--ps2-text);line-height:1.6;font-size:13px}
.editor-info-dialog dl{display:grid;grid-template-columns:minmax(130px,1fr) minmax(130px,1fr);gap:9px 18px;margin:0 0 20px;font-size:13px}
.editor-info-dialog dt,.editor-info-dialog dd{margin:0;line-height:1.5}.editor-info-dialog dd{color:var(--ps2-muted)}
.editor-info-dialog>button{display:block;margin:18px 0 0 auto}.editor-info-dialog form{display:flex;align-items:center;gap:10px}
.editor-info-dialog .editor-command-list{display:grid;gap:2px;justify-content:stretch;margin-top:8px}.editor-command-list button{text-align:left}.editor-info-dialog input[type=search]{width:100%}
@media(max-width:480px){.editor-info-dialog dl{grid-template-columns:1fr;gap:4px}.editor-info-dialog dd{margin-bottom:10px}.editor-menu-popup{min-width:0}.editor-menu-hint{padding-left:12px;font-size:10px}.editor-menubar>button{padding:0 7px!important}}
.project-status{padding:7px 10px;font:12px 'Segoe UI',Arial,sans-serif;color:var(--ps2-error);overflow-wrap:anywhere;white-space:pre-wrap}
.project-status:empty{display:none}
.project-menu{position:fixed;z-index:10000;min-width:205px;max-width:calc(100vw - 12px);margin:0;padding:5px;background:var(--ps2-editor);color:var(--ps2-text);border:1px solid var(--ps2-border);border-radius:5px;box-shadow:0 4px 14px #0007;font:13px 'Segoe UI',Arial,sans-serif}
.project-menu button{display:flex;align-items:center;gap:10px;text-align:left;width:100%;min-height:27px!important;border:0!important;border-radius:3px!important;background:transparent;color:inherit;padding:4px 12px!important;font:13px 'Segoe UI',Arial,sans-serif!important;text-transform:none!important;white-space:nowrap}
.project-menu button:hover,.project-menu button:focus{background:var(--ps2-selection)!important;color:var(--ps2-text);outline:none}
.project-menu hr{height:1px;border:0;background:var(--ps2-border);margin:5px 4px}
.project-dialog{background:var(--ps2-button);color:var(--ps2-text);border:1px solid var(--ps2-border);border-radius:6px;padding:20px;width:min(420px,calc(100vw - 24px));font:13px 'Segoe UI',Arial,sans-serif}
.project-dialog::backdrop{background:#0008}.project-dialog form{display:grid;gap:12px}.project-dialog label{display:grid;gap:8px}.project-dialog input,.project-dialog select{width:100%;min-width:0;padding:7px;box-sizing:border-box;background:var(--ps2-input);color:var(--ps2-text);border:1px solid var(--ps2-border);font:inherit}
.project-dialog div{display:flex;gap:8px;justify-content:flex-end}.project-dialog p{margin:0;color:var(--ps2-error);font-size:12px}.project-dialog .project-target{color:var(--ps2-muted);font-size:12px}
.project-dialog button.project-danger{background:#9e2424;color:#fff;border:1px solid #cf4d4d}
.project-dialog .editor-setting-row{display:grid;grid-template-columns:minmax(120px,1fr) minmax(100px,2fr);align-items:center;margin-bottom:12px;gap:12px}
.project-dialog .editor-search-option{display:inline-flex;align-items:center;gap:5px;margin:10px 12px 10px 0}
.project-dialog input[type=checkbox]{width:auto;margin:0}
.project-dialog .workspace-search-results{display:flex;flex-direction:column;align-items:stretch;justify-content:flex-start;max-height:45vh;overflow:auto;gap:4px}
.workspace-search-results button{text-align:left;white-space:pre-wrap;overflow-wrap:anywhere;flex:none}
@media(max-width:700px){.project-activity{width:36px}.project-activity>.project-icon-button{width:35px}.project-explorer{max-width:calc(100% - 150px)}}
`;
