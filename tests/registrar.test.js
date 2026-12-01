// Miguel Zaiter - 2025-0928
// HU-02 - Pruebas automatizadas de registro de productos

const { expect } = require('chai')
const { By } = require('selenium-webdriver')
const addContext = require('mochawesome/addContext')
const path = require('path')

const {
    iniciarServidor,
    detenerServidor
} = require('./helpers/server')

const {
    iniciarNavegador,
    tomarCaptura,
    cerrarNavegador
} = require('./helpers/browser')

const {
    iniciarSesionValida,
    completarProducto,
    guardarProducto,
    obtenerTexto,
    esperarTexto,
    obtenerFilaProducto,
    campoEsValido
} = require('./helpers/actions')

describe('HU-02 - Registro de productos', function () {

    let driver

    // Preparar un inventario vacio antes de cada escenario
    beforeEach(async function () {

        driver = null

        await iniciarServidor([])

        driver = await iniciarNavegador()

        await iniciarSesionValida(driver)
    })

    // Generar evidencia y limpiar el entorno
    afterEach(async function () {

        try {

            if (driver) {

                const estado = this.currentTest.state === 'passed'
                    ? 'PASS'
                    : 'FAIL'

                const codigo = this.currentTest.title.split(' ')[0]

                const rutaCaptura = await tomarCaptura(
                    driver,
                    `HU02_${codigo}_${estado}`
                )

                addContext(this, {
                    title: 'Evidencia del escenario',
                    value: '../screenshots/' + path.basename(rutaCaptura)
                })
            }

        } finally {

            try {
                await cerrarNavegador(driver)
            } finally {
                await detenerServidor()
            }
        }
    })

    // Comprobar que no se registraron productos invalidos
    async function comprobarInventarioVacio() {

        expect(
            await obtenerTexto(driver, 'contadorProductos')
        ).to.equal('Total de productos: 0')

        expect(
            await obtenerTexto(driver, 'tablaProductos')
        ).to.equal('No hay productos registrados')

        expect(
            await obtenerTexto(driver, 'valorInventario')
        ).to.equal('Valor total del inventario: RD$ 0.00')

        // Verificar los datos directamente en la API
        const respuesta = await driver.executeAsyncScript(function (done) {

            fetch('/productos')
                .then(async respuesta => {
                    done({
                        estado: respuesta.status,
                        datos: await respuesta.json()
                    })
                })
                .catch(error => done({ error: error.message }))
        })

        expect(respuesta.estado).to.equal(200)

        expect(respuesta.datos).to.deep.equal([])
    }

    // CP04 - Registro de un producto valido
    it('CP04 - Registrar producto con datos validos', async function () {

        await completarProducto(
            driver,
            'Teclado inalámbrico',
            1500,
            10
        )

        await guardarProducto(driver)

        const mensaje = await esperarTexto(
            driver,
            'mensaje',
            'Producto registrado correctamente'
        )

        expect(mensaje).to.equal(
            'Producto registrado correctamente'
        )

        const fila = await obtenerFilaProducto(
            driver,
            'Teclado inalámbrico'
        )

        const celdas = await fila.findElements(By.css('td'))

        expect(await celdas[0].getText()).to.equal(
            'Teclado inalámbrico'
        )

        expect(await celdas[1].getText()).to.equal('RD$ 1500.00')

        expect(await celdas[2].getText()).to.equal('10')

        expect(
            await obtenerTexto(driver, 'contadorProductos')
        ).to.equal('Total de productos: 1')

        expect(
            await obtenerTexto(driver, 'valorInventario')
        ).to.equal('Valor total del inventario: RD$ 15000.00')

        // Verificar que el producto permanece despues de recargar
        await driver.navigate().refresh()

        await obtenerFilaProducto(
            driver,
            'Teclado inalámbrico'
        )
    })

    // CP05 - Rechazar precio negativo
    it('CP05 - Rechazar producto con precio negativo', async function () {

        await completarProducto(
            driver,
            'Mouse óptico',
            -500,
            10
        )

        await guardarProducto(driver)

        expect(
            await campoEsValido(driver, 'precio')
        ).to.equal(false)

        await comprobarInventarioVacio()
    })

    // CP06 - Valores limite permitidos
    it('CP06 - Registrar producto con precio minimo y cantidad cero', async function () {

        await completarProducto(
            driver,
            'Producto de prueba límite',
            0.01,
            0
        )

        await guardarProducto(driver)

        await esperarTexto(
            driver,
            'mensaje',
            'Producto registrado correctamente'
        )

        const fila = await obtenerFilaProducto(
            driver,
            'Producto de prueba límite'
        )

        const celdas = await fila.findElements(By.css('td'))

        expect(await celdas[1].getText()).to.equal('RD$ 0.01')

        expect(await celdas[2].getText()).to.equal(
            '0 - Stock bajo'
        )

        expect(
            await obtenerTexto(driver, 'contadorProductos')
        ).to.equal('Total de productos: 1')

        expect(
            await obtenerTexto(driver, 'valorInventario')
        ).to.equal('Valor total del inventario: RD$ 0.00')
    })

    // CP04A - Nombre obligatorio
    it('CP04A - Rechazar producto con nombre vacio', async function () {

        await completarProducto(driver, '', 1500, 10)

        await guardarProducto(driver)

        expect(
            await campoEsValido(driver, 'nombre')
        ).to.equal(false)

        await comprobarInventarioVacio()
    })

    // CP04B - Nombre compuesto por espacios
    it('CP04B - Rechazar nombre compuesto por espacios', async function () {

        await completarProducto(driver, '   ', 1500, 10)

        await guardarProducto(driver)

        const mensaje = await esperarTexto(
            driver,
            'mensaje',
            'Datos del producto invalidos'
        )

        expect(mensaje).to.equal(
            'Datos del producto invalidos'
        )

        await comprobarInventarioVacio()
    })

    // CP04C - Precio igual a cero
    it('CP04C - Rechazar producto con precio igual a cero', async function () {

        await completarProducto(driver, 'Monitor', 0, 10)

        await guardarProducto(driver)

        expect(
            await campoEsValido(driver, 'precio')
        ).to.equal(false)

        await comprobarInventarioVacio()
    })

    // CP04D - Cantidad negativa
    it('CP04D - Rechazar producto con cantidad negativa', async function () {

        await completarProducto(driver, 'Monitor', 1500, -1)

        await guardarProducto(driver)

        expect(
            await campoEsValido(driver, 'cantidad')
        ).to.equal(false)

        await comprobarInventarioVacio()
    })

    // CP04E - Cantidad decimal
    it('CP04E - Rechazar producto con cantidad decimal', async function () {

        await completarProducto(driver, 'Monitor', 1500, 2.5)

        await guardarProducto(driver)

        expect(
            await campoEsValido(driver, 'cantidad')
        ).to.equal(false)

        await comprobarInventarioVacio()
    })

    // CP04F - Campos numericos obligatorios
    it('CP04F - Rechazar precio y cantidad vacios', async function () {

        await completarProducto(driver, 'Monitor', '', '')

        await guardarProducto(driver)

        expect(
            await campoEsValido(driver, 'precio')
        ).to.equal(false)

        expect(
            await campoEsValido(driver, 'cantidad')
        ).to.equal(false)

        await comprobarInventarioVacio()
    })
})
