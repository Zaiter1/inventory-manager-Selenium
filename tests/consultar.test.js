
// Miguel Zaiter - 2025-0928
// HU-03 - Pruebas automatizadas de consulta de productos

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
    buscarProducto,
    limpiarBusqueda,
    obtenerFilaProducto
} = require('./helpers/actions')

describe('HU-03 - Consulta de productos', function () {

    let driver

    // Datos iniciales para las pruebas de consulta
    const productosIniciales = [
        {
            id: 1,
            nombre: 'Teclado inalámbrico',
            precio: 1500,
            cantidad: 10
        },
        {
            id: 2,
            nombre: 'Mouse óptico',
            precio: 600,
            cantidad: 5
        },
        {
            id: 3,
            nombre: 'Monitor',
            precio: 6500,
            cantidad: 6
        }
    ]

    // Preparar el navegador antes de cada escenario
    beforeEach(async function () {

        driver = null

        driver = await iniciarNavegador()
    })

    // Preparar el servidor con los datos necesarios
    async function prepararInventario(productos = productosIniciales) {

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
                    `HU03_${codigo}_${estado}`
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

    // Obtener los nombres de los productos visibles
    async function obtenerNombresVisibles() {

        const filas = await driver.findElements(
            By.css('#tablaProductos tr')
        )

        const nombres = []

        for (const fila of filas) {

            const celdas = await fila.findElements(By.css('td'))

            if (celdas.length === 4) {

                nombres.push(await celdas[0].getText())
            }
        }

        return nombres
    }

    // Esperar hasta que la tabla muestre los productos esperados
    async function esperarProductosVisibles(nombresEsperados) {

        await driver.wait(async function () {

            const nombres = await obtenerNombresVisibles()

            return JSON.stringify(nombres) ===
                JSON.stringify(nombresEsperados)

        }, 10000)

        expect(
            await obtenerNombresVisibles()
        ).to.deep.equal(nombresEsperados)
    }

    // CP07 - Buscar un producto existente
    it('CP07 - Buscar producto existente', async function () {

        await prepararInventario()

        await buscarProducto(driver, 'teclado')

        await esperarProductosVisibles([
            'Teclado inalámbrico'
        ])

        const fila = await obtenerFilaProducto(
            driver,
            'Teclado inalámbrico'
        )

        const celdas = await fila.findElements(By.css('td'))

        expect(await celdas[1].getText()).to.equal(
            'RD$ 1500.00'
        )

        expect(await celdas[2].getText()).to.equal('10')
    })

    // CP08 - Buscar un producto inexistente
    it('CP08 - Buscar producto inexistente', async function () {

        await prepararInventario()

        await buscarProducto(driver, 'Impresora inexistente')

        const mensaje = await esperarTexto(
            driver,
            'tablaProductos',
            'No se encontraron productos'
        )

        expect(mensaje).to.equal(
            'No se encontraron productos'
        )

        expect(
            await obtenerNombresVisibles()
        ).to.deep.equal([])
    })

    // CP09 - Identificar productos con stock bajo
    it('CP09 - Identificar productos con stock bajo', async function () {

        await prepararInventario()

        const filaMouse = await obtenerFilaProducto(
            driver,
            'Mouse óptico'
        )

        const filaMonitor = await obtenerFilaProducto(
            driver,
            'Monitor'
        )

        const celdasMouse = await filaMouse.findElements(
            By.css('td')
        )

        const celdasMonitor = await filaMonitor.findElements(
            By.css('td')
        )

        // Cantidad igual a 5: stock bajo
        expect(await celdasMouse[2].getText()).to.equal(
            '5 - Stock bajo'
        )

        // Cantidad superior a 5: stock normal
        expect(await celdasMonitor[2].getText()).to.equal('6')

        expect(await filaMonitor.getText()).not.to.include(
            'Stock bajo'
        )
    })

    // CP07A - Visualizar todos los productos
    it('CP07A - Visualizar todos los productos y sus datos', async function () {

        await prepararInventario()

        await esperarProductosVisibles([
            'Teclado inalámbrico',
            'Mouse óptico',
            'Monitor'
        ])

        for (const producto of productosIniciales) {

            const fila = await obtenerFilaProducto(
                driver,
                producto.nombre
            )

            const celdas = await fila.findElements(By.css('td'))

            expect(await celdas[0].getText()).to.equal(
                producto.nombre
            )

            expect(await celdas[1].getText()).to.equal(
                'RD$ ' + producto.precio.toFixed(2)
            )

            const cantidadEsperada = producto.cantidad <= 5
                ? producto.cantidad + ' - Stock bajo'
                : String(producto.cantidad)

            expect(await celdas[2].getText()).to.equal(
                cantidadEsperada
            )
        }
    })

    // CP07B - Busqueda sin distinguir mayusculas
    it('CP07B - Buscar sin distinguir mayusculas y minusculas', async function () {

        await prepararInventario()

        await buscarProducto(driver, 'TECLADO')

        await esperarProductosVisibles([
            'Teclado inalámbrico'
        ])

        await buscarProducto(driver, 'tEcLaDo')

        await esperarProductosVisibles([
            'Teclado inalámbrico'
        ])
    })

    // CP07C - Limpiar la busqueda
    it('CP07C - Limpiar busqueda y mostrar todos los productos', async function () {

        await prepararInventario()

        await buscarProducto(driver, 'mouse')

        await esperarProductosVisibles([
            'Mouse óptico'
        ])

        await limpiarBusqueda(driver)

        await esperarProductosVisibles([
            'Teclado inalámbrico',
            'Mouse óptico',
            'Monitor'
        ])

        const campoBusqueda = await driver.findElement(
            By.id('buscarProducto')
        )

        expect(
            await campoBusqueda.getAttribute('value')
        ).to.equal('')
    })

    // CP07D - Contador y valor total del inventario
    it('CP07D - Verificar contador y valor total del inventario', async function () {

        await prepararInventario()

        expect(
            await obtenerTexto(driver, 'contadorProductos')
        ).to.equal('Total de productos: 3')

        expect(
            await obtenerTexto(driver, 'valorInventario')
        ).to.equal('Valor total del inventario: RD$ 57000.00')

        // El filtro no debe modificar los totales generales
        await buscarProducto(driver, 'mouse')

        await esperarProductosVisibles([
            'Mouse óptico'
        ])

        expect(
            await obtenerTexto(driver, 'contadorProductos')
        ).to.equal('Total de productos: 3')

        expect(
            await obtenerTexto(driver, 'valorInventario')
        ).to.equal('Valor total del inventario: RD$ 57000.00')
    })

    // CP07E - Consultar inventario vacio
    it('CP07E - Mostrar mensaje cuando el inventario esta vacio', async function () {

        await prepararInventario([])

        const mensaje = await esperarTexto(
            driver,
            'tablaProductos',
            'No hay productos registrados'
        )

        expect(mensaje).to.equal(
            'No hay productos registrados'
        )

        expect(
            await obtenerTexto(driver, 'contadorProductos')
        ).to.equal('Total de productos: 0')

        expect(
            await obtenerTexto(driver, 'valorInventario')
        ).to.equal('Valor total del inventario: RD$ 0.00')

        expect(
            await obtenerNombresVisibles()
        ).to.deep.equal([])
    })

    // CP07F - Consulta sin iniciar sesion
    it('CP07F - Rechazar consulta de productos sin iniciar sesion', async function () {

        await iniciarServidor(productosIniciales)

        await abrirLogin(driver)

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

        expect(respuesta.estado).to.equal(401)

        expect(respuesta.datos.mensaje).to.equal(
            'Debes iniciar sesion'
        )
    })
})
