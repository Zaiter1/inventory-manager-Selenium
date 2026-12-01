// Miguel Zaiter - 2025-0928
// HU-04 - Pruebas automatizadas de actualizacion de productos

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
    completarProducto,
    guardarProducto,
    obtenerElemento,
    obtenerTexto,
    esperarTexto,
    obtenerFilaProducto,
    seleccionarEditar,
    cancelarEdicion,
    campoEsValido
} = require('./helpers/actions')

describe('HU-04 - Actualizacion de productos', function () {

    let driver

    // Producto inicial para las pruebas de actualizacion
    const productoOriginal = {
        id: 1,
        nombre: 'Teclado inalámbrico',
        precio: 1500,
        cantidad: 10
    }

    // Preparar el entorno antes de cada escenario
    beforeEach(async function () {

        driver = null

        await iniciarServidor([productoOriginal])

        driver = await iniciarNavegador()
    })

    // Iniciar sesion y seleccionar el producto
    async function prepararEdicion() {

        await iniciarSesionValida(driver)

        await seleccionarEditar(
            driver,
            productoOriginal.nombre
        )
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
                    `HU04_${codigo}_${estado}`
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

    // Comprobar que el producto original no fue modificado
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

        // Comprobar tambien los datos almacenados
        const productos = await consultarProductosAPI()

        expect(productos).to.deep.equal([productoOriginal])
    }

    // CP10 - Actualizacion valida
    it('CP10 - Actualizar producto con datos validos', async function () {

        await prepararEdicion()

        await completarProducto(
            driver,
            'Teclado mecánico',
            2500,
            15
        )

        await guardarProducto(driver)

        const mensaje = await esperarTexto(
            driver,
            'mensaje',
            'Producto actualizado correctamente'
        )

        expect(mensaje).to.equal(
            'Producto actualizado correctamente'
        )

        const fila = await obtenerFilaProducto(
            driver,
            'Teclado mecánico'
        )

        const celdas = await fila.findElements(By.css('td'))

        expect(await celdas[0].getText()).to.equal(
            'Teclado mecánico'
        )

        expect(await celdas[1].getText()).to.equal(
            'RD$ 2500.00'
        )

        expect(await celdas[2].getText()).to.equal('15')

        expect(
            await obtenerTexto(driver, 'contadorProductos')
        ).to.equal('Total de productos: 1')

        expect(
            await obtenerTexto(driver, 'valorInventario')
        ).to.equal('Valor total del inventario: RD$ 37500.00')

        // Verificar que se actualizo el mismo producto
        const productos = await consultarProductosAPI()

        expect(productos).to.deep.equal([
            {
                id: 1,
                nombre: 'Teclado mecánico',
                precio: 2500,
                cantidad: 15
            }
        ])

        // Verificar que los cambios permanecen al recargar
        await driver.navigate().refresh()

        await obtenerFilaProducto(
            driver,
            'Teclado mecánico'
        )
    })

    // CP11 - Cantidad negativa
    it('CP11 - Rechazar actualizacion con cantidad negativa', async function () {

        await prepararEdicion()

        await completarProducto(
            driver,
            'Teclado mecánico',
            2500,
            -1
        )

        await guardarProducto(driver)

        expect(
            await campoEsValido(driver, 'cantidad')
        ).to.equal(false)

        await comprobarProductoOriginal()
    })

    // CP12 - Valores limite permitidos
    it('CP12 - Actualizar producto con precio minimo y cantidad cero', async function () {

        await prepararEdicion()

        await completarProducto(
            driver,
            productoOriginal.nombre,
            0.01,
            0
        )

        await guardarProducto(driver)

        await esperarTexto(
            driver,
            'mensaje',
            'Producto actualizado correctamente'
        )

        await esperarTexto(
            driver,
            'valorInventario',
            'Valor total del inventario: RD$ 0.00'
        )

        const fila = await obtenerFilaProducto(
            driver,
            productoOriginal.nombre
        )

        const celdas = await fila.findElements(By.css('td'))

        expect(await celdas[1].getText()).to.equal(
            'RD$ 0.01'
        )

        expect(await celdas[2].getText()).to.equal(
            '0 - Stock bajo'
        )

        expect(
            await obtenerTexto(driver, 'contadorProductos')
        ).to.equal('Total de productos: 1')

        const productos = await consultarProductosAPI()

        expect(productos).to.deep.equal([
            {
                id: 1,
                nombre: productoOriginal.nombre,
                precio: 0.01,
                cantidad: 0
            }
        ])
    })

    // CP10A - Cargar datos originales
    it('CP10A - Cargar datos originales al seleccionar editar', async function () {

        await prepararEdicion()

        const nombre = await obtenerElemento(driver, 'nombre')

        const precio = await obtenerElemento(driver, 'precio')

        const cantidad = await obtenerElemento(driver, 'cantidad')

        expect(await nombre.getAttribute('value')).to.equal(
            productoOriginal.nombre
        )

        expect(Number(await precio.getAttribute('value'))).to.equal(
            productoOriginal.precio
        )

        expect(Number(await cantidad.getAttribute('value'))).to.equal(
            productoOriginal.cantidad
        )

        expect(
            await obtenerTexto(driver, 'tituloFormulario')
        ).to.equal('Editar producto')

        expect(
            await obtenerTexto(driver, 'btnGuardar')
        ).to.equal('Guardar cambios')

        const botonCancelar = await obtenerElemento(
            driver,
            'btnCancelar'
        )

        expect(await botonCancelar.isDisplayed()).to.equal(true)
    })

    // CP10B - Cancelar la edicion
    it('CP10B - Cancelar edicion y conservar datos originales', async function () {

        await prepararEdicion()

        await completarProducto(
            driver,
            'Producto modificado',
            5000,
            20
        )

        await cancelarEdicion(driver)

        await comprobarProductoOriginal()

        const nombre = await obtenerElemento(driver, 'nombre')

        const precio = await obtenerElemento(driver, 'precio')

        const cantidad = await obtenerElemento(driver, 'cantidad')

        expect(await nombre.getAttribute('value')).to.equal('')

        expect(await precio.getAttribute('value')).to.equal('')

        expect(await cantidad.getAttribute('value')).to.equal('')

        const botonCancelar = await obtenerElemento(
            driver,
            'btnCancelar'
        )

        expect(await botonCancelar.isDisplayed()).to.equal(false)
    })

    // CP10C - Nombre obligatorio
    it('CP10C - Rechazar actualizacion con nombre vacio', async function () {

        await prepararEdicion()

        await completarProducto(driver, '', 2500, 15)

        await guardarProducto(driver)

        expect(
            await campoEsValido(driver, 'nombre')
        ).to.equal(false)

        await comprobarProductoOriginal()
    })

    // CP10D - Nombre compuesto por espacios
    it('CP10D - Rechazar actualizacion con nombre compuesto por espacios', async function () {

        await prepararEdicion()

        await completarProducto(driver, '   ', 2500, 15)

        await guardarProducto(driver)

        const mensaje = await esperarTexto(
            driver,
            'mensaje',
            'Datos del producto invalidos'
        )

        expect(mensaje).to.equal(
            'Datos del producto invalidos'
        )

        await comprobarProductoOriginal()
    })

    // CP10E - Precio igual a cero
    it('CP10E - Rechazar actualizacion con precio igual a cero', async function () {

        await prepararEdicion()

        await completarProducto(
            driver,
            'Teclado mecánico',
            0,
            15
        )

        await guardarProducto(driver)

        expect(
            await campoEsValido(driver, 'precio')
        ).to.equal(false)

        await comprobarProductoOriginal()
    })

    // CP10F - Precio negativo
    it('CP10F - Rechazar actualizacion con precio negativo', async function () {

        await prepararEdicion()

        await completarProducto(
            driver,
            'Teclado mecánico',
            -500,
            15
        )

        await guardarProducto(driver)

        expect(
            await campoEsValido(driver, 'precio')
        ).to.equal(false)

        await comprobarProductoOriginal()
    })

    // CP10G - Cantidad decimal
    it('CP10G - Rechazar actualizacion con cantidad decimal', async function () {

        await prepararEdicion()

        await completarProducto(
            driver,
            'Teclado mecánico',
            2500,
            2.5
        )

        await guardarProducto(driver)

        expect(
            await campoEsValido(driver, 'cantidad')
        ).to.equal(false)

        await comprobarProductoOriginal()
    })

    // CP10H - Actualizacion sin iniciar sesion
    it('CP10H - Rechazar actualizacion sin iniciar sesion', async function () {

        await abrirLogin(driver)

        const respuesta = await driver.executeAsyncScript(function (done) {

            fetch('/productos/1', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    nombre: 'Producto no autorizado',
                    precio: 5000,
                    cantidad: 20
                })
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

        // Iniciar sesion y comprobar que no hubo modificaciones
        await iniciarSesionValida(driver)

        await comprobarProductoOriginal()
    })
})
