import { useState } from 'react'
import './App.css'

const paletteItems = [
  { type: 'text', label: 'Cuadro de texto', icon: 'T', description: 'Texto estático o expresión' },
  { type: 'table', label: 'Tabla', icon: '▦', description: 'Datos tabulares' },
  { type: 'image', label: 'Imagen', icon: '▧', description: 'Logotipo o imagen' },
  { type: 'rectangle', label: 'Rectángulo', icon: '□', description: 'Contenedor visual' },
]

const initialElements = [
  { id: 1, type: 'text', label: 'Reporte de ventas', x: 70, y: 58, width: 360, height: 48, fontSize: 22, fontFamily: 'Segoe UI', textAlign: 'left', fontColor: '#253448', backgroundColor: '#ffffff', borderWidth: 1, borderStyle: 'solid', borderColor: '#aebaca' },
  { id: 2, type: 'text', label: 'Resumen comercial por región', x: 70, y: 116, width: 280, height: 30, fontSize: 13, fontFamily: 'Segoe UI', textAlign: 'left', fontColor: '#697586', backgroundColor: '#ffffff', borderWidth: 1, borderStyle: 'solid', borderColor: '#aebaca' },
  { id: 3, type: 'table', label: 'Ventas por región', x: 70, y: 205, width: 620, height: 190 },
]

const iconFor = (type) => paletteItems.find((item) => item.type === type)?.icon ?? '□'
const paperSizes = {
  A4: { width: 210, height: 297 },
  A3: { width: 297, height: 420 },
  Carta: { width: 215.9, height: 279.4 },
  Legal: { width: 215.9, height: 355.6 },
}
const canvasSizeFor = (paper) => ({ width: Math.round(paper.width * 96 / 25.4), height: Math.round(paper.height * 96 / 25.4) })
const reportBoundary = { left: 18, top: 18, right: 18, bottom: 18 }
const cssPixels = (value) => value === undefined || value === null ? undefined : `${value}px`

function App() {
  const [elements, setElements] = useState(initialElements)
  const [selectedId, setSelectedId] = useState(1)
  const [zoom, setZoom] = useState(100)
  const [activeTab, setActiveTab] = useState('Diseño')
  const [paperType, setPaperType] = useState('A4')
  const [isBordersOpen, setIsBordersOpen] = useState(false)
  const [borderSide, setBorderSide] = useState('Top')
  const [radiusCorner, setRadiusCorner] = useState('TopLeft')

  const selected = elements.find((element) => element.id === selectedId)
  const canFormatText = selected?.type === 'text'
  const reportCanvasSize = canvasSizeFor(paperSizes[paperType])

  const getBorderValue = (property, fallback) => {
    if (!selected) return fallback
    const suffix = property.charAt(0).toUpperCase() + property.slice(1)
    const key = borderSide === 'all' ? `border${suffix}` : `border${borderSide}${suffix}`
    return selected[key] ?? fallback
  }

  const updateBorder = (property, value) => {
    const suffix = property.charAt(0).toUpperCase() + property.slice(1)
    const key = borderSide === 'all' ? `border${suffix}` : `border${borderSide}${suffix}`
    updateSelected(key, property === 'width' ? Number(value) : value)
  }

  const getRadiusValue = () => {
    if (!selected) return 0
    return selected[`border${radiusCorner}Radius`] ?? 0
  }

  const updateRadius = (value) => {
    updateSelected(`border${radiusCorner}Radius`, value)
  }

  const changePaperType = (type) => {
    const size = canvasSizeFor(paperSizes[type])
    setPaperType(type)
    setElements((current) => current.map((element) => {
      const width = Math.min(element.width, size.width - reportBoundary.left - reportBoundary.right)
      const height = Math.min(element.height, size.height - reportBoundary.top - reportBoundary.bottom)
      return {
        ...element,
        width,
        height,
        x: Math.min(Math.max(reportBoundary.left, element.x), size.width - reportBoundary.right - width),
        y: Math.min(Math.max(reportBoundary.top, element.y), size.height - reportBoundary.bottom - height),
      }
    }))
  }

  const addElement = (type, x = 120, y = 150) => {
    const item = paletteItems.find((paletteItem) => paletteItem.type === type)
    const next = {
      id: Date.now(),
      type,
      label: item.label,
      x,
      y,
      width: type === 'table' ? 620 : type === 'text' ? 260 : 180,
      height: type === 'table' ? 180 : type === 'text' ? 38 : 110,
      fontSize: type === 'text' ? 16 : undefined,
      fontFamily: type === 'text' ? 'Segoe UI' : undefined,
      fontColor: '#253448',
      backgroundColor: '#ffffff',
      borderWidth: 1,
      borderStyle: type === 'image' ? 'dashed' : 'solid',
      borderColor: '#aebaca',
      textAlign: 'left',
    }
    setElements((current) => [...current, next])
    setSelectedId(next.id)
  }

  const updateSelected = (property, value) => {
    const numericProperties = ['x', 'y', 'width', 'height', 'fontSize', 'borderRadius', 'borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomRightRadius', 'borderBottomLeftRadius']
    setElements((current) => current.map((element) => {
      if (element.id !== selectedId) return element
      if (!numericProperties.includes(property)) return { ...element, [property]: value }

      const numericValue = Number(value)
      if (property === 'width') {
        return { ...element, width: Math.min(Math.max(1, numericValue), reportCanvasSize.width - reportBoundary.right - element.x) }
      }
      if (property === 'x') {
        return { ...element, x: Math.min(Math.max(reportBoundary.left, numericValue), reportCanvasSize.width - reportBoundary.right - element.width) }
      }
      if (property === 'height') {
        return { ...element, height: Math.min(Math.max(1, numericValue), reportCanvasSize.height - reportBoundary.bottom - element.y) }
      }
      if (property === 'y') {
        return { ...element, y: Math.min(Math.max(reportBoundary.top, numericValue), reportCanvasSize.height - reportBoundary.bottom - element.height) }
      }
      return { ...element, [property]: numericValue }
    }))
  }

  const setTextAlignment = (textAlign) => {
    if (canFormatText) updateSelected('textAlign', textAlign)
  }

  const resizeElementWidth = (event, element) => {
    event.stopPropagation()
    event.preventDefault()
    const startX = event.clientX
    const pointerId = event.pointerId
    const handleMove = (moveEvent) => {
      if (moveEvent.pointerId !== pointerId) return
      const width = Math.round(element.width + (moveEvent.clientX - startX) / (zoom / 100))
      setElements((current) => current.map((item) => item.id === element.id
        ? { ...item, width: Math.min(Math.max(1, width), reportCanvasSize.width - reportBoundary.right - item.x) }
        : item))
    }
    const handleUp = (upEvent) => {
      if (upEvent.pointerId !== pointerId) return
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerup', handleUp)
      window.removeEventListener('pointercancel', handleUp)
    }
    window.addEventListener('pointermove', handleMove)
    window.addEventListener('pointerup', handleUp)
    window.addEventListener('pointercancel', handleUp)
  }

  const moveElement = (event, element) => {
    event.stopPropagation()
    const bounds = event.currentTarget.parentElement.getBoundingClientRect()
    const offsetX = event.clientX - bounds.left - element.x
    const offsetY = event.clientY - bounds.top - element.y
    const handleMove = (moveEvent) => {
      setElements((current) => current.map((item) => item.id === element.id
        ? { ...item, x: Math.min(Math.max(reportBoundary.left, moveEvent.clientX - bounds.left - offsetX), reportCanvasSize.width - reportBoundary.right - item.width), y: Math.min(Math.max(reportBoundary.top, moveEvent.clientY - bounds.top - offsetY), reportCanvasSize.height - reportBoundary.bottom - item.height) }
        : item))
    }
    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerup', handleUp)
    }
    window.addEventListener('pointermove', handleMove)
    window.addEventListener('pointerup', handleUp)
  }

  return (
    <main className="report-designer">
      <header className="designer-header">
        <div className="brand"><span className="brand-mark">R</span><strong>Report Designer</strong><span className="breadcrumb">/ Ventas regionales</span></div>
        <div className="header-actions"><span className="saved-status"><span className="status-dot" /> Guardado</span><button className="icon-button" aria-label="Deshacer">↶</button><button className="icon-button" aria-label="Rehacer">↷</button><button className="preview-button">▶ Vista previa</button><button className="primary-button">Guardar</button></div>
      </header>

      <nav className="designer-tabs">
        {['Diseño', 'Insertar'].map((tab) => <button key={tab} className={activeTab === tab ? 'tab active' : 'tab'} onClick={() => setActiveTab(tab)}>{tab}</button>)}
        <span className="tab-separator" /><button className={activeTab === 'Propiedades del informe' ? 'tab active' : 'tab'} onClick={() => setActiveTab('Propiedades del informe')}>Propiedades del informe</button>
      </nav>

      <section className="designer-toolbar">
        {activeTab === 'Propiedades del informe' ? (
          <div className="tool-group"><span className="tool-group-title">Página</span><div className="tool-group-content"><label className="font-size-control">Tipo de papel <select aria-label="Tipo de papel" value={paperType} onChange={(event) => changePaperType(event.target.value)}>{Object.entries(paperSizes).map(([type, size]) => <option key={type} value={type}>{type} ({size.width} × {size.height} mm)</option>)}</select></label></div></div>
        ) : activeTab === 'Insertar' ? (
          <div className="tool-group"><span className="tool-group-title">Insertar</span><div className="tool-group-content">{paletteItems.map((item) => <button key={item.type} className="toolbar-button" title={item.description} onClick={() => addElement(item.type)}>{item.icon}<small>{item.label}</small></button>)}</div></div>
        ) : <>
        <div className="tool-group"><span className="tool-group-title">Portapapeles</span><div className="tool-group-content"><button className="toolbar-button">▣<small>Pegar</small></button><button className="toolbar-button">✂<small>Cortar</small></button></div></div>
        <div className="tool-group"><span className="tool-group-title">Alinear texto</span><div className="tool-group-content"><button disabled={!canFormatText} className={`toolbar-button ${selected?.textAlign === 'left' ? 'is-active' : ''}`} title="Alinear a la izquierda" onClick={() => setTextAlignment('left')}>≡<small>Izquierda</small></button><button disabled={!canFormatText} className={`toolbar-button ${selected?.textAlign === 'center' ? 'is-active' : ''}`} title="Centrar texto" onClick={() => setTextAlignment('center')}>☰<small>Centrar</small></button><button disabled={!canFormatText} className={`toolbar-button ${selected?.textAlign === 'right' ? 'is-active' : ''}`} title="Alinear a la derecha" onClick={() => setTextAlignment('right')}>≡<small>Derecha</small></button><button disabled={!canFormatText} className={`toolbar-button ${selected?.textAlign === 'justify' ? 'is-active' : ''}`} title="Justificar texto" onClick={() => setTextAlignment('justify')}>☷<small>Justificar</small></button></div></div>
        <div className="tool-group font-group"><span className="tool-group-title">Fuente</span><div className="tool-group-content"><label className="font-size-control">Fuente <select className="font-family-select" aria-label="Familia tipográfica" value={selected?.fontFamily ?? 'Segoe UI'} onChange={(event) => updateSelected('fontFamily', event.target.value)} disabled={!canFormatText}><option value="Segoe UI">Segoe UI</option><option value="Arial">Arial</option><option value="Calibri">Calibri</option><option value="Verdana">Verdana</option><option value="Tahoma">Tahoma</option><option value="Georgia">Georgia</option><option value="Times New Roman">Times New Roman</option><option value="Consolas">Consolas</option></select></label><label className="font-size-control">Tamaño <select aria-label="Tamaño de fuente" value={selected?.fontSize ?? 16} onChange={(event) => updateSelected('fontSize', event.target.value)} disabled={!canFormatText}><option value="10">10</option><option value="12">12</option><option value="13">13</option><option value="14">14</option><option value="16">16</option><option value="18">18</option><option value="20">20</option><option value="22">22</option><option value="24">24</option><option value="28">28</option><option value="32">32</option></select> pt</label><label className="color-control"><span className="text-color-button"><span className="text-color-letter">T</span><input type="color" aria-label="Color del texto" value={selected?.fontColor ?? '#253448'} onChange={(event) => updateSelected('fontColor', event.target.value)} disabled={!canFormatText} /></span></label><label className="color-control"><span className="background-color-button"><span className="background-color-letter">B</span><input type="color" aria-label="Color de fondo" value={selected?.backgroundColor ?? '#ffffff'} onChange={(event) => updateSelected('backgroundColor', event.target.value)} disabled={!selected} /></span></label></div></div>
        <div className="tool-group toolbar-spacer"><span className="tool-group-title">Vista</span><div className="tool-group-content"><button className="toolbar-button">▤<small>Reglas</small></button><label className="zoom-control">{zoom}% <input type="range" min="50" max="150" value={zoom} onChange={(event) => setZoom(event.target.value)} /></label></div></div>
        </>}
      </section>

      <div className="designer-workspace">
        <aside className="side-panel report-explorer"><div className="panel-title"><strong>Explorador de informes</strong><button>⋮</button></div><div className="report-tree"><div className="tree-row expanded">⌄ <span className="report-icon">▤</span> Ventas regionales</div><div className="tree-row child selected-tree">◈ Cuerpo del informe</div><div className="tree-row child">◈ Encabezado de página</div><div className="tree-row child">◈ Pie de página</div><div className="tree-row">› <span className="report-icon">◫</span> Parámetros</div><div className="tree-row">› <span className="report-icon">▦</span> Conjuntos de datos</div></div></aside>

        <section className="canvas-area">
          <div className="canvas-toolbar"><span>Informe: <strong>Ventas regionales</strong></span><span className="canvas-dimensions">{paperType} · Vertical · {paperSizes[paperType].width} × {paperSizes[paperType].height} mm</span></div>
          <div className="ruler-corner">↗</div><div className="ruler horizontal-ruler">{[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((number) => <span key={number}>{number}</span>)}</div><div className="ruler vertical-ruler">{[0, 1, 2, 3, 4, 5, 6, 7, 8].map((number) => <span key={number}>{number}</span>)}</div>
          <div className="report-canvas" onClick={() => setSelectedId(null)} style={{ width: reportCanvasSize.width, height: reportCanvasSize.height, transform: `scale(${zoom / 100})`, transformOrigin: 'top left' }}>
            <div className="canvas-boundary" />
            {elements.map((element) => <div key={element.id} className={`report-element element-${element.type} ${selectedId === element.id ? 'selected' : ''}`} style={{ left: element.x, top: element.y, width: element.width, height: element.height, fontSize: element.fontSize, fontFamily: element.fontFamily, color: element.fontColor, backgroundColor: element.backgroundColor, textAlign: element.textAlign, borderTopLeftRadius: cssPixels(element.borderTopLeftRadius ?? element.borderRadius), borderTopRightRadius: cssPixels(element.borderTopRightRadius ?? element.borderRadius), borderBottomRightRadius: cssPixels(element.borderBottomRightRadius ?? element.borderRadius), borderBottomLeftRadius: cssPixels(element.borderBottomLeftRadius ?? element.borderRadius), borderTopWidth: cssPixels(element.borderTopWidth ?? element.borderWidth), borderTopStyle: element.borderTopStyle ?? element.borderStyle, borderTopColor: element.borderTopColor ?? element.borderColor, borderRightWidth: cssPixels(element.borderRightWidth ?? element.borderWidth), borderRightStyle: element.borderRightStyle ?? element.borderStyle, borderRightColor: element.borderRightColor ?? element.borderColor, borderBottomWidth: cssPixels(element.borderBottomWidth ?? element.borderWidth), borderBottomStyle: element.borderBottomStyle ?? element.borderStyle, borderBottomColor: element.borderBottomColor ?? element.borderColor, borderLeftWidth: cssPixels(element.borderLeftWidth ?? element.borderWidth), borderLeftStyle: element.borderLeftStyle ?? element.borderStyle, borderLeftColor: element.borderLeftColor ?? element.borderColor }} onClick={(event) => { event.stopPropagation(); setSelectedId(element.id) }} onPointerDown={(event) => moveElement(event, element)}>
              {element.type === 'text' && <span className="text-content">{element.label}</span>}
              {element.type === 'table' && <><strong>{element.label}</strong><div className="table-preview"><span>Región</span><span>Ventas</span><span>Variación</span><span>Norte</span><span>$ 48,200</span><span>+12.4%</span><span>Centro</span><span>$ 35,800</span><span>+8.1%</span><span>Sur</span><span>$ 21,450</span><span>-2.3%</span></div></>}
              {element.type === 'image' && <><span className="image-placeholder">▧</span><small>Arrastre una imagen aquí</small></>}
              {element.type === 'rectangle' && <span>{element.label}</span>}
              {selectedId === element.id && <i className="resize-handle" onPointerDown={(event) => resizeElementWidth(event, element)} />}
            </div>)}
          </div>
        </section>

         <aside className="right-column">
            <section className="side-panel properties-panel"><div className="panel-title"><strong>Propiedades</strong><button>⌃</button></div>{selected ? <><div className="property-object"><span className="property-object-icon">{iconFor(selected.type)}</span><strong>{selected.label}</strong></div><label>Nombre<input value={selected.label} onChange={(event) => updateSelected('label', event.target.value)} /></label><div className="property-grid"><label>Posición X<input type="number" min={reportBoundary.left} max={reportCanvasSize.width - reportBoundary.right - selected.width} value={Math.round(selected.x)} onChange={(event) => updateSelected('x', event.target.value)} /></label><label>Posición Y<input type="number" min={reportBoundary.top} max={reportCanvasSize.height - reportBoundary.bottom - selected.height} value={Math.round(selected.y)} onChange={(event) => updateSelected('y', event.target.value)} /></label><label>Ancho<input type="number" min="1" max={Math.max(1, reportCanvasSize.width - reportBoundary.right - selected.x)} value={selected.width} onChange={(event) => updateSelected('width', event.target.value)} /></label><label>Alto<input type="number" min="1" max={Math.max(1, reportCanvasSize.height - reportBoundary.bottom - selected.y)} value={selected.height} onChange={(event) => updateSelected('height', event.target.value)} /></label></div><div className="property-section"><span>Formato</span><button onClick={() => setIsBordersOpen((current) => !current)} aria-expanded={isBordersOpen}>▤  Bordes <b>{isBordersOpen ? '⌃' : '›'}</b></button>{isBordersOpen && <div className="border-controls"><div className="border-side-selector"><button className={borderSide === 'Top' ? 'active' : ''} onClick={() => setBorderSide('Top')}>Arriba</button><button className={borderSide === 'Right' ? 'active' : ''} onClick={() => setBorderSide('Right')}>Derecha</button><button className={borderSide === 'Bottom' ? 'active' : ''} onClick={() => setBorderSide('Bottom')}>Abajo</button><button className={borderSide === 'Left' ? 'active' : ''} onClick={() => setBorderSide('Left')}>Izquierda</button></div><label>Estilo<select value={getBorderValue('style', 'solid')} onChange={(event) => updateBorder('style', event.target.value)}><option value="solid">Continuo</option><option value="dashed">Discontinuo</option><option value="dotted">Punteado</option><option value="double">Doble</option><option value="none">Sin borde</option></select></label><label>Grosor<select value={getBorderValue('width', 1)} onChange={(event) => updateBorder('width', event.target.value)}><option value="0">0 px</option><option value="1">1 px</option><option value="2">2 px</option><option value="3">3 px</option><option value="4">4 px</option></select></label><label>Color<input type="color" value={getBorderValue('color', '#aebaca')} onChange={(event) => updateBorder('color', event.target.value)} /></label><label>Esquina<select value={radiusCorner} onChange={(event) => setRadiusCorner(event.target.value)}><option value="TopLeft">Superior izquierda</option><option value="TopRight">Superior derecha</option><option value="BottomRight">Inferior derecha</option><option value="BottomLeft">Inferior izquierda</option></select></label><label>Border radius<select value={getRadiusValue()} onChange={(event) => updateRadius(event.target.value)}><option value="0">0 px</option><option value="2">2 px</option><option value="4">4 px</option><option value="6">6 px</option><option value="8">8 px</option><option value="12">12 px</option><option value="16">16 px</option><option value="24">24 px</option></select></label></div>}<button>◒  Relleno <b>›</b></button></div></> : <p className="empty-properties">Seleccione un elemento del informe para ver sus propiedades.</p>}</section></aside>
      </div>
      <footer className="designer-statusbar"><span><i className="status-dot" /> Listo</span><span>1 elemento seleccionado</span><span className="status-spacer" /><span>Coordenadas: {selected ? `${Math.round(selected.x)}, ${Math.round(selected.y)}` : '—'}</span><span>Zoom {zoom}%</span></footer>
    </main>
  )
}

export default App
