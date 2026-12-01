
// Miguel Zaiter - 2025-0928
// HU-05 - Pruebas automatizadas de eliminacion de productos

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
    abrirLogin,
    obtenerTexto,
    esperarTexto,
    obtenerFilaProducto,
    eliminarProducto
} = require('./helpers/actions')

describe('HU-05 - Eliminacion de productos', function () {

    let driver

    // Datos iniciales para las pruebas
    const productoOriginal = {
        id: 1,
        nombre: 'Teclado inalámbrico',
        precio: 1500,
        cantidad: 10
    }

    const segundoProducto = {
        id: 2,
        nombre: 'Mouse óptico',
        precio: 600,
        cantidad: 5
    }

    // Preparar el navegador antes de cada escenario
    beforeEach(async function () {

        driver = null

        driver = await iniciarNavegador()
    })

    // Preparar el inventario con los productos necesarios
    async function prepararInventario(productos = [productoOriginal]) {

        await iniciarServidor(productos)

        await iniciarSesionValida(driver)
    }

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
                    `HU05_${codigo}_${estado}`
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

    // Consultar los productos almacenados mediante la API
    async function consultarProductosAPI() {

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

        return respuesta.datos
    }

    // Comprobar que un producto no aparece en la tabla
    async function comprobarProductoEliminado(nombre) {

        await driver.wait(async function () {

            const filas = await driver.findElements(
                By.css('#tablaProductos tr')
            )

            for (const fila of filas) {

                const celdas = await fila.findElements(
                    By.css('td')
                )

                if (celdas.length === 4) {

                    const nombreProducto = await celdas[0].getText()

                    if (nombreProducto === nombre) {

                        return false
                    }
                }
            }

            return true

        }, 10000)

        // Comprobar tambien que no existe en la API
        const productos = await consultarProductosAPI()

        expect(
            productos.some(producto => producto.nombre === nombre)
        ).to.equal(false)
    }

    // Comprobar que el producto original permanece intacto
    async function comprobarProductoOriginal() {

        const fila = await obtenerFilaProducto(
            driver,
            productoOriginal.nombre
        )

        const celdas = await fila.findElements(By.css('td'))

        expect(await celdas[0].getText()).to.equal(
            productoOriginal.nombre
        )

        expect(await celdas[1].getText()).to.equal(
            'RD$ 1500.00'
        )

        expect(await celdas[2].getText()).to.equal('10')

        expect(
            await obtenerTexto(driver, 'contadorProductos')
        ).to.equal('Total de productos: 1')

        expect(
            await obtenerTexto(driver, 'valorInventario')
        ).to.equal('Valor total del inventario: RD$ 15000.00')

        const productos = await consultarProductosAPI()

        expect(productos).to.deep.equal([productoOriginal])
    }

    // CP13 - Eliminar producto confirmando la operacion
    it('CP13 - Eliminar producto confirmando la operacion', async function () {

        await prepararInventario([
            productoOriginal,
            segundoProducto
        ])

        await eliminarProducto(
            driver,
            productoOriginal.nombre,
            true
        )

        const mensaje = await esperarTexto(
            driver,
            'mensaje',
            'Producto eliminado correctamente'
        )

        expect(mensaje).to.equal(
            'Producto eliminado correctamente'
        )

        await esperarTexto(
            driver,
            'contadorProductos',
            'Total de productos: 1'
        )

        await comprobarProductoEliminado(
            productoOriginal.nombre
        )

        // Comprobar que el segundo producto permanece
        await obtenerFilaProducto(
            driver,
            segundoProducto.nombre
        )

        const productos = await consultarProductosAPI()

        expect(productos).to.deep.equal([segundoProducto])

        // Verificar que la eliminacion permanece al recargar
        await driver.navigate().refresh()

        await obtenerFilaProducto(
            driver,
            segundoProducto.nombre
        )

        await comprobarProductoEliminado(
            productoOriginal.nombre
        )
    })

    // CP14 - Cancelar eliminacion
    it('CP14 - Cancelar eliminacion y conservar el producto', async function () {

        await prepararInventario()

        await eliminarProducto(
            driver,
            productoOriginal.nombre,
            false
        )

        await comprobarProductoOriginal()

        // Verificar que el producto permanece al recargar
        await driver.navigate().refresh()

        await obtenerFilaProducto(
            driver,
            productoOriginal.nombre
        )

        await comprobarProductoOriginal()
    })

    // CP15 - Eliminar el ultimo producto
    it('CP15 - Eliminar el ultimo producto del inventario', async function () {

        await prepararInventario()

        await eliminarProducto(
            driver,
            productoOriginal.nombre,
            true
        )

        await esperarTexto(
            driver,
            'mensaje',
            'Producto eliminado correctamente'
        )

        const mensajeTabla = await esperarTexto(
            driver,
            'tablaProductos',
            'No hay productos registrados'
        )

        expect(mensajeTabla).to.equal(
            'No hay productos registrados'
        )

        expect(
            await obtenerTexto(driver, 'contadorProductos')
        ).to.equal('Total de productos: 0')

        expect(
            await obtenerTexto(driver, 'valorInventario')
        ).to.equal('Valor total del inventario: RD$ 0.00')

        const productos = await consultarProductosAPI()

        expect(productos).to.deep.equal([])
    })

    // CP13A - Recalcular contador y valor del inventario
    it('CP13A - Recalcular contador y valor despues de eliminar', async function () {

        await prepararInventario([
            productoOriginal,
            segundoProducto
        ])

        // Verificar los valores iniciales
        expect(
            await obtenerTexto(driver, 'contadorProductos')
        ).to.equal('Total de productos: 2')

        expect(
            await obtenerTexto(driver, 'valorInventario')
        ).to.equal('Valor total del inventario: RD$ 18000.00')

        await eliminarProducto(
            driver,
            productoOriginal.nombre,
            true
        )

        await esperarTexto(
            driver,
            'mensaje',
            'Producto eliminado correctamente'
        )

        await esperarTexto(
            driver,
            'contadorProductos',
            'Total de productos: 1'
        )

        await esperarTexto(
            driver,
            'valorInventario',
            'Valor total del inventario: RD$ 3000.00'
        )

        // Verificar los valores finales
        expect(
            await obtenerTexto(driver, 'contadorProductos')
        ).to.equal('Total de productos: 1')

        expect(
            await obtenerTexto(driver, 'valorInventario')
        ).to.equal('Valor total del inventario: RD$ 3000.00')

        await comprobarProductoEliminado(
            productoOriginal.nombre
        )

        const productos = await consultarProductosAPI()

        expect(productos).to.deep.equal([segundoProducto])
    })

    // CP13B - Eliminar producto inexistente
    it('CP13B - Rechazar eliminacion de producto inexistente', async function () {

        await prepararInventario()

        const respuesta = await driver.executeAsyncScript(function (done) {

            fetch('/productos/999999', {
                method: 'DELETE'
            })
            .then(async respuesta => {
                done({
                    estado: respuesta.status,
                    datos: await respuesta.json()
                })
            })
            .catch(error => done({ error: error.message }))
        })

        expect(respuesta.estado).to.equal(404)

        expect(respuesta.datos.mensaje).to.equal(
            'Producto no encontrado'
        )

        // Comprobar que no se eliminaron otros productos
        await comprobarProductoOriginal()
    })

    // CP13C - Eliminar sin iniciar sesion
    it('CP13C - Rechazar eliminacion sin iniciar sesion', async function () {

        await iniciarServidor([productoOriginal])

        await abrirLogin(driver)

        const respuesta = await driver.executeAsyncScript(function (done) {

            fetch('/productos/1', {
                method: 'DELETE'
            })
            .then(async respuesta => {
                done({
                    estado: respuesta.status,
                    datos: await respuesta.json()
                })
            })
            .catch(error => done({ error: error.message }))
        })

        expect(respuesta.estado).to.equal(401)

        expect(respuesta.datos.mensaje).to.equal(
            'Debes iniciar sesion'
        )

        // Iniciar sesion y comprobar que el producto sigue existiendo
        await iniciarSesionValida(driver)

        await comprobarProductoOriginal()
    })
})
