import { useState, useEffect, useRef } from 'react'

const generateId = () => Math.random().toString(36).substr(2, 9)

const icons = ['📄', '📝', '📋', '📌', '⭐', '🔥', '💡', '🎯', '📊', '📈']

function App() {
  const [pages, setPages] = useState(() => {
    const saved = localStorage.getItem('notion-clone-pages')
    if (saved) return JSON.parse(saved)
    return [{
      id: generateId(),
      title: 'Getting Started',
      icon: '👋',
      blocks: [
        { id: generateId(), type: 'h1', content: 'Welcome to your Notion Clone!' },
        { id: generateId(), type: 'paragraph', content: 'This is a simple block-based editor inspired by Notion.' },
        { id: generateId(), type: 'h2', content: 'Features' },
        { id: generateId(), type: 'bullet', content: 'Create multiple pages' },
        { id: generateId(), type: 'bullet', content: 'Different block types (heading, quote, code, etc.)' },
        { id: generateId(), type: 'bullet', content: 'Auto-save to localStorage' },
        { id: generateId(), type: 'quote', content: 'Start typing to create your own notes!' },
      ]
    }]
  })

  const [activePageId, setActivePageId] = useState(pages[0]?.id || null)
  const [showToolbar, setShowToolbar] = useState(false)
  const [toolbarPosition, setToolbarPosition] = useState({ top: 0, left: 0 })
  const [selectedBlockId, setSelectedBlockId] = useState(null)
  
  const activePage = pages.find(p => p.id === activePageId)
  const inputRefs = useRef({})

  useEffect(() => {
    localStorage.setItem('notion-clone-pages', JSON.stringify(pages))
  }, [pages])

  const createPage = () => {
    const newPage = {
      id: generateId(),
      title: '',
      icon: icons[Math.floor(Math.random() * icons.length)],
      blocks: [{ id: generateId(), type: 'paragraph', content: '' }]
    }
    setPages([...pages, newPage])
    setActivePageId(newPage.id)
  }

  const deletePage = (e, pageId) => {
    e.stopPropagation()
    if (pages.length === 1) return
    const newPages = pages.filter(p => p.id !== pageId)
    setPages(newPages)
    if (activePageId === pageId) {
      setActivePageId(newPages[0].id)
    }
  }

  const updatePageTitle = (title) => {
    setPages(pages.map(p => 
      p.id === activePageId ? { ...p, title } : p
    ))
  }

  const updatePageIcon = () => {
    const newIcon = icons[Math.floor(Math.random() * icons.length)]
    setPages(pages.map(p => 
      p.id === activePageId ? { ...p, icon: newIcon } : p
    ))
  }

  const addBlock = (afterBlockId) => {
    const newBlock = { id: generateId(), type: 'paragraph', content: '' }
    const blockIndex = activePage.blocks.findIndex(b => b.id === afterBlockId)
    const newBlocks = [...activePage.blocks]
    newBlocks.splice(blockIndex + 1, 0, newBlock)
    
    setPages(pages.map(p => 
      p.id === activePageId ? { ...p, blocks: newBlocks } : p
    ))
    
    setTimeout(() => {
      inputRefs.current[newBlock.id]?.focus()
    }, 0)
  }

  const updateBlock = (blockId, updates) => {
    setPages(pages.map(p => 
      p.id === activePageId ? {
        ...p,
        blocks: p.blocks.map(b => 
          b.id === blockId ? { ...b, ...updates } : b
        )
      } : p
    ))
  }

  const deleteBlock = (blockId) => {
    if (activePage.blocks.length === 1) return
    const blockIndex = activePage.blocks.findIndex(b => b.id === blockId)
    const prevBlock = activePage.blocks[blockIndex - 1]
    
    setPages(pages.map(p => 
      p.id === activePageId ? {
        ...p,
        blocks: p.blocks.filter(b => b.id !== blockId)
      } : p
    ))
    
    if (prevBlock) {
      setTimeout(() => {
        inputRefs.current[prevBlock.id]?.focus()
      }, 0)
    }
  }

  const handleKeyDown = (e, block, index) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      addBlock(block.id)
    }
    
    if (e.key === 'Backspace' && block.content === '') {
      e.preventDefault()
      deleteBlock(block.id)
    }
    
    if (e.key === '/' && block.content === '') {
      e.preventDefault()
      showBlockMenu(e, block)
    }
    
    if (e.key === 'ArrowUp' && index > 0) {
      e.preventDefault()
      const prevBlock = activePage.blocks[index - 1]
      inputRefs.current[prevBlock.id]?.focus()
    }
    
    if (e.key === 'ArrowDown' && index < activePage.blocks.length - 1) {
      e.preventDefault()
      const nextBlock = activePage.blocks[index + 1]
      inputRefs.current[nextBlock.id]?.focus()
    }
  }

  const showBlockMenu = (e, block) => {
    const rect = e.target.getBoundingClientRect()
    setToolbarPosition({
      top: rect.bottom + window.scrollY + 8,
      left: rect.left + window.scrollX
    })
    setSelectedBlockId(block.id)
    setShowToolbar(true)
  }

  const changeBlockType = (type) => {
    if (selectedBlockId) {
      updateBlock(selectedBlockId, { type, content: '' })
      setShowToolbar(false)
      setTimeout(() => {
        inputRefs.current[selectedBlockId]?.focus()
      }, 0)
    }
  }

  const blockTypes = [
    { type: 'paragraph', label: 'Text', shortcut: 'Ctrl+Alt+0' },
    { type: 'h1', label: 'Heading 1', shortcut: 'Ctrl+Alt+1' },
    { type: 'h2', label: 'Heading 2', shortcut: 'Ctrl+Alt+2' },
    { type: 'h3', label: 'Heading 3', shortcut: 'Ctrl+Alt+3' },
    { type: 'bullet', label: 'Bullet List', shortcut: 'Ctrl+Shift+8' },
    { type: 'quote', label: 'Quote', shortcut: 'Ctrl+Shift+>' },
    { type: 'code', label: 'Code', shortcut: 'Ctrl+Alt+C' },
  ]

  if (!activePage) {
    return (
      <div className="app">
        <div className="empty-state">
          <div className="empty-state-icon">📝</div>
          <p>No pages yet. Create your first page!</p>
          <button className="add-block-btn" onClick={createPage}>
            <span>+</span> New Page
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="app">
      <div className="sidebar">
        <h2>Pages</h2>
        <ul className="page-list">
          {pages.map(page => (
            <li
              key={page.id}
              className={`page-item ${page.id === activePageId ? 'active' : ''}`}
              onClick={() => setActivePageId(page.id)}
            >
              <span className="page-icon" onClick={updatePageIcon}>{page.icon}</span>
              <span style={{ flex: 1 }}>{page.title || 'Untitled'}</span>
              <button 
                className="block-type-btn"
                onClick={(e) => deletePage(e, page.id)}
                title="Delete page"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
        <button className="add-block-btn" onClick={createPage} style={{ marginTop: '16px' }}>
          <span>+</span> New Page
        </button>
      </div>

      <div className="main-content">
        <input
          type="text"
          className="page-title"
          value={activePage.title}
          onChange={(e) => updatePageTitle(e.target.value)}
          placeholder="Untitled"
        />

        {activePage.blocks.map((block, index) => (
          <div key={block.id} className="block">
            <div className="block-controls">
              <button 
                className="block-type-btn"
                onClick={(e) => showBlockMenu(e, block)}
                title="Click for options"
              >
                ⋮⋮
              </button>
            </div>
            <input
              ref={el => inputRefs.current[block.id] = el}
              type="text"
              className={`block-input ${block.type}`}
              value={block.content}
              onChange={(e) => updateBlock(block.id, { content: e.target.value })}
              onKeyDown={(e) => handleKeyDown(e, block, index)}
              placeholder={
                block.type === 'h1' ? 'Heading 1' :
                block.type === 'h2' ? 'Heading 2' :
                block.type === 'h3' ? 'Heading 3' :
                block.type === 'quote' ? 'Empty quote' :
                block.type === 'code' ? 'Code' :
                "Type '/' for commands"
              }
            />
          </div>
        ))}

        <button className="add-block-btn" onClick={() => addBlock(activePage.blocks[activePage.blocks.length - 1].id)}>
          <span>+</span> Add a block
        </button>
      </div>

      {showToolbar && (
        <>
          <div 
            className="toolbar"
            style={{ top: toolbarPosition.top, left: toolbarPosition.left }}
          >
            {blockTypes.map(bt => (
              <button
                key={bt.type}
                className={`toolbar-btn ${selectedBlockId && activePage.blocks.find(b => b.id === selectedBlockId)?.type === bt.type ? 'active' : ''}`}
                onClick={() => changeBlockType(bt.type)}
              >
                {bt.label}
              </button>
            ))}
          </div>
          <div 
            style={{ position: 'fixed', inset: 0, zIndex: 999 }}
            onClick={() => setShowToolbar(false)}
          />
        </>
      )}
    </div>
  )
}

export default App
