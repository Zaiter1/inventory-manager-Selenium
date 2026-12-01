// Miguel Zaiter - 2025-0928
// Configuracion del servidor para las pruebas automatizadas

const { spawn } = require('child_process')
const fs = require('fs')
const path = require('path')
const os = require('os')

const PORT = 3001
const BASE_URL = `http://localhost:${PORT}`

let servidor
let carpetaTemporal

// Iniciar el servidor con datos independientes
async function iniciarServidor(productosIniciales = []) {

    // Crear una carpeta temporal para las pruebas
    carpetaTemporal = fs.mkdtempSync(
        path.join(os.tmpdir(), 'inventory-selenium-')
    )

    const dataPath = path.join(
        carpetaTemporal,
        'productos.test.json'
    )

    // Preparar los datos iniciales del escenario
    fs.writeFileSync(
        dataPath,
        JSON.stringify(productosIniciales, null, 2)
    )

    // Iniciar el servidor de pruebas
    servidor = spawn(process.execPath, ['index.js'], {
        cwd: path.join(__dirname, '../..'),
        env: {
            ...process.env,
            PORT: String(PORT),
            DATA_PATH: dataPath
        },
        stdio: ['ignore', 'pipe', 'pipe']
    })

    // Esperar hasta que el servidor este disponible
    await new Promise((resolve, reject) => {

        const timeout = setTimeout(() => {
            reject(new Error('El servidor no pudo iniciar a tiempo'))
        }, 10000)

        servidor.stdout.on('data', data => {
            if (data.toString().includes('Servidor ejecutándose')) {
                clearTimeout(timeout)
                resolve()
            }
        })

        servidor.stderr.on('data', data => {
            console.error(data.toString())
        })

        servidor.once('error', error => {
            clearTimeout(timeout)
            reject(error)
        })

        servidor.once('exit', codigo => {
            clearTimeout(timeout)
            reject(new Error(`El servidor termino con codigo ${codigo}`))
        })
    })
}

// Detener el servidor y eliminar los datos temporales
async function detenerServidor() {

    if (servidor) {
        if (servidor.exitCode === null && servidor.signalCode === null && servidor.pid) {
            await new Promise(resolve => {
                servidor.once('close', resolve)
                servidor.kill()
            })
        }

        servidor = null
    }

    if (carpetaTemporal) {
        fs.rmSync(carpetaTemporal, {
            recursive: true,
            force: true
        })

        carpetaTemporal = null
    }
}

module.exports = {
    iniciarServidor,
    detenerServidor,
    BASE_URL
}
