import { contentType, getContentType } from '../utils/media'

interface RenderHtmlVars {
  directories: string[]
  files: string[]
  path: string
}

async function makeDirList(dirs: string[], path?: string) {
  if (path) {
    path = path.replace(/\/+$/g, '')
  }
  const dirPath = path ? `${path}/` : '/'

  if (dirs.length === 0)
    return `
      <div class="flex flex-col items-center justify-center py-16 px-4">
        <div class="w-20 h-20 mb-4 rounded-full bg-slate-100 flex items-center justify-center">
          <span class="lnr lnr-folder text-4xl text-slate-400"></span>
        </div>
        <p class="text-lg text-slate-500 font-medium">No directories found</p>
        <p class="text-sm text-slate-400 mt-1">This location is empty</p>
      </div>
    `

  return `
    <div class="dirs">
      <div class="dirs_container">
        ${dirs
          .map(
            (dir: any) => `
        <div class="dir_item">
          <a href="/browse${dirPath}${dir}" class="group">
            <div class="flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-lg">
              <span class="lnr lnr-folder text-xl"></span>
            </div>
            <div class="flex-1 min-w-0">
              <span class="block font-medium text-slate-700 truncate">${dir}</span>
              <span class="block text-xs text-slate-400">Directory</span>
            </div>
            <span class="lnr lnr-chevron-right text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity"></span>
          </a>
        </div>
        `,
          )
          .join('')}
      </div>
    </div>
  `
}

async function cleanUpFiles(files: string[]) {
  const supportedMimeTypes: string[] = [...Object.keys(contentType)]

  return files.filter((file) => {
    const ext = file.replace(/.*\./, '').toLowerCase()
    if (ext && supportedMimeTypes.includes(ext)) {
      return file
    }
  })
}

function processIcons(ext: string): string {
  return getContentType(ext).split('/')[0]
}

function getIcon(ext: string): string {
  const mime = processIcons(ext)
  switch (mime) {
    case 'image':
      return 'lnr-picture'
    case 'video':
      return 'lnr-film-play'
    case 'audio':
      return 'lnr-volume-high'
    case 'text':
      return 'lnr-file-empty'
    case 'application':
      return 'lnr-file-add'
    default:
      return 'lnr-file-empty'
  }
}

function getIconColor(ext: string): string {
  const mime = processIcons(ext)
  switch (mime) {
    case 'image':
      return 'from-purple-500 to-purple-600'
    case 'video':
      return 'from-red-500 to-red-600'
    case 'audio':
      return 'from-green-500 to-green-600'
    case 'text':
      return 'from-slate-500 to-slate-600'
    case 'application':
      return 'from-orange-500 to-orange-600'
    default:
      return 'from-gray-500 to-gray-600'
  }
}

function getFileSize(file: string): string {
  // This is a placeholder - you'd need to pass actual file sizes from the backend
  return 'File'
}

async function makeFileList(
  files: string[],
  path?: string,
): Promise<[string, number]> {
  if (path) {
    path = path.replace(/\/+$/g, '')
  }

  files = await cleanUpFiles(files)
  const length = files.length
  let fileListRender: string

  if (length === 0) {
    fileListRender = `
      <div class="flex flex-col items-center justify-center py-16 px-4">
        <div class="w-20 h-20 mb-4 rounded-full bg-slate-100 flex items-center justify-center">
          <span class="lnr lnr-file-empty text-4xl text-slate-400"></span>
        </div>
        <p class="text-lg text-slate-500 font-medium">No files found</p>
        <p class="text-sm text-slate-400 mt-1">Try another location</p>
      </div>
    `
    return [fileListRender, length]
  }

  const filePath = path ? `${path}/` : '/'

  fileListRender = `
    <div class="files-grid">
      ${files
        .map((file: any) => {
          const ext = file.replace(/.*\./, '').toLowerCase()
          const icon = getIcon(ext)
          const iconColor = getIconColor(ext)
          
          return `
      <div class="file-item">
        <a href="/stream${`${filePath}${file}`.replace(/\s/g, '%20')}" class="group">
          <div class="flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br ${iconColor} text-white shadow-lg">
            <span class="lnr ${icon} text-xl"></span>
          </div>
          <div class="flex-1 min-w-0">
            <span class="block font-medium text-slate-700 truncate">${file}</span>
            <span class="block text-xs text-slate-400">${ext.toUpperCase()}</span>
          </div>
          <span class="lnr lnr-chevron-right text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity"></span>
        </a>
      </div>
      `
        })
        .join('')}
    </div>
  `

  return [fileListRender, length]
}

export default async function (vars: RenderHtmlVars) {
  const dirs = await makeDirList(vars.directories, vars.path)
  const [files, filesLength] = await makeFileList(vars.files, vars.path)
  
  // Format the current path for breadcrumb
  const pathParts = vars.path ? vars.path.split('/').filter(Boolean) : []
  const breadcrumb = pathParts.length > 0 
    ? `<span class="text-slate-400">/</span> ${pathParts.join(' <span class="text-slate-400">/</span> ')}`
    : '<span class="text-slate-500">Root</span>'

  return `
  <!DOCTYPE html>
  <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>File Explorer${vars.path ? ' - ' + vars.path : ''}</title>
      <link rel="stylesheet" href="/assets/linearicons.min.css" />
      <link rel="stylesheet" href="/assets/main.css" />
    </head>
    <body class="bg-gradient-to-br from-slate-50 via-slate-100 to-slate-200 min-h-screen">
      <!-- Header -->
      <header class="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center shadow-lg flex-shrink-0">
                <span class="lnr lnr-briefcase text-white text-xl"></span>
              </div>
              <div class="min-w-0">
                <h1 class="text-xl font-bold text-slate-800">File Explorer</h1>
                <div class="text-sm text-slate-500 flex items-center gap-1 flex-wrap">
                  ${breadcrumb}
                </div>
              </div>
            </div>
            
            <div class="flex items-center gap-2 w-full sm:w-auto">
              <a href="/browse" class="go_home flex-1 sm:flex-initial justify-center">
                <span class="lnr lnr-home"></span>
                <span>Home</span>
              </a>
              <button onclick="history.back()" class="go_back flex-1 sm:flex-initial justify-center">
                <span class="lnr lnr-chevron-left"></span>
                <span>Back</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <!-- Main Content -->
      <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <!-- Directories Section -->
        ${vars.directories.length > 0 ? `
        <section class="mb-12">
          <div class="flex items-center gap-3 mb-6 bg-white rounded-xl p-4 shadow-sm border border-slate-200">
            <div class="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
              <span class="lnr lnr-folder text-blue-600 text-lg"></span>
            </div>
            <div class="flex-1 min-w-0">
              <h2 class="text-lg sm:text-xl font-bold text-slate-800">Folders</h2>
            </div>
            <span class="text-sm font-semibold text-slate-500 bg-slate-100 px-3 py-1.5 rounded-full flex-shrink-0">${vars.directories.length}</span>
          </div>
          ${dirs}
        </section>
        ` : ''}

        <!-- Files Section -->
        <section>
          <div class="flex items-center gap-3 mb-6 bg-white rounded-xl p-4 shadow-sm border border-slate-200">
            <div class="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0">
              <span class="lnr lnr-file-empty text-purple-600 text-lg"></span>
            </div>
            <div class="flex-1 min-w-0">
              <h2 class="text-lg sm:text-xl font-bold text-slate-800">Files</h2>
            </div>
            <span class="text-sm font-semibold text-slate-500 bg-slate-100 px-3 py-1.5 rounded-full flex-shrink-0">${filesLength}</span>
          </div>
          ${files}
        </section>
      </main>

      <!-- Footer -->
      <footer class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 mt-16">
        <div class="text-center text-sm text-slate-400">
          <p>Modern File Explorer</p>
        </div>
      </footer>
    </body>
  </html>
  `
}

