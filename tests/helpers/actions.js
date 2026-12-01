
// Miguel Zaiter - 2025-0928
// Acciones reutilizables para las pruebas automatizadas

const { By, until } = require('selenium-webdriver')
const { BASE_URL } = require('./server')

const TIEMPO_ESPERA = 10000

// Localizar un elemento mediante su ID
async function obtenerElemento(driver, id) {

    const elemento = await driver.wait(
        until.elementLocated(By.id(id)),
        TIEMPO_ESPERA
    )

    return elemento
}

// Completar un campo de texto o numerico
async function completarCampo(driver, id, valor) {

    const elemento = await obtenerElemento(driver, id)

    await elemento.clear()

    if (String(valor) !== '') {
        await elemento.sendKeys(String(valor))
    }
}

// Hacer clic en un elemento
async function hacerClic(driver, id) {

    const elemento = await obtenerElemento(driver, id)

    await driver.wait(
        until.elementIsVisible(elemento),
        TIEMPO_ESPERA
    )

    await elemento.click()
}

// Abrir la pagina de inicio de sesion
async function abrirLogin(driver) {

    await driver.get(`${BASE_URL}/login.html`)

    await obtenerElemento(driver, 'formLogin')
}

// Completar y enviar el formulario de inicio de sesion
async function iniciarSesion(driver, usuario, contrasena) {

    await abrirLogin(driver)

    await completarCampo(driver, 'usuario', usuario)

    await completarCampo(driver, 'contrasena', contrasena)

    await hacerClic(driver, 'btnLogin')
}

// Esperar que el inventario termine de cargar
async function esperarInventario(driver) {

    await obtenerElemento(driver, 'formProducto')

    await driver.wait(
        until.elementLocated(
            By.css('#tablaProductos tr')
        ),
        TIEMPO_ESPERA
    )
}

// Iniciar sesion con credenciales validas
async function iniciarSesionValida(driver) {

    await iniciarSesion(driver, 'admin', 'Admin123')

    await esperarInventario(driver)
}

// Completar el formulario de productos
async function completarProducto(driver, nombre, precio, cantidad) {

    await completarCampo(driver, 'nombre', nombre)

    await completarCampo(driver, 'precio', precio)

    await completarCampo(driver, 'cantidad', cantidad)
}

// Enviar el formulario de productos
async function guardarProducto(driver) {

    await hacerClic(driver, 'btnGuardar')
}

// Obtener el texto de un elemento
async function obtenerTexto(driver, id) {

    const elemento = await obtenerElemento(driver, id)

    return await elemento.getText()
}

// Esperar un mensaje o texto especifico
async function esperarTexto(driver, id, textoEsperado) {

    const elemento = await obtenerElemento(driver, id)

    await driver.wait(
        until.elementTextContains(elemento, textoEsperado),
        TIEMPO_ESPERA
    )

    return await elemento.getText()
}

// Buscar productos por nombre
async function buscarProducto(driver, nombre) {

    await completarCampo(driver, 'buscarProducto', nombre)
}

// Limpiar la busqueda
async function limpiarBusqueda(driver) {

    await hacerClic(driver, 'btnLimpiarBusqueda')
}

// Localizar una fila mediante el nombre del producto
async function obtenerFilaProducto(driver, nombre) {

    return await driver.wait(async () => {

        const filas = await driver.findElements(
            By.css('#tablaProductos tr')
        )

        for (const fila of filas) {

            const celdas = await fila.findElements(
                By.css('td')
            )

            if (
                celdas.length === 4 &&
                await celdas[0].getText() === nombre
            ) {
                return fila
            }
        }

        return false

    }, TIEMPO_ESPERA)
}

// Seleccionar un producto para editar
async function seleccionarEditar(driver, nombre) {

    const fila = await obtenerFilaProducto(driver, nombre)

    const boton = await fila.findElement(
        By.css('button.editar')
    )

    await boton.click()

    await esperarTexto(
        driver,
        'tituloFormulario',
        'Editar producto'
    )
}

// Cancelar la edicion de un producto
async function cancelarEdicion(driver) {

    await hacerClic(driver, 'btnCancelar')
}

// Eliminar un producto confirmando o cancelando
async function eliminarProducto(driver, nombre, confirmar = true) {

    const fila = await obtenerFilaProducto(driver, nombre)

    const boton = await fila.findElement(
        By.css('button.eliminar')
    )

    await boton.click()

    const alerta = await driver.wait(
        until.alertIsPresent(),
        TIEMPO_ESPERA
    )

    if (confirmar) {
        await alerta.accept()
    } else {
        await alerta.dismiss()
    }
}

// Comprobar la validez de un campo HTML
async function campoEsValido(driver, id) {

    const elemento = await obtenerElemento(driver, id)

    return await driver.executeScript(
        'return arguments[0].validity.valid;',
        elemento
    )
}

// Cerrar la sesion del usuario
async function cerrarSesion(driver) {

    await hacerClic(driver, 'btnCerrarSesion')

    await driver.wait(
        until.urlContains('/login.html'),
        TIEMPO_ESPERA
    )

    await obtenerElemento(driver, 'formLogin')
}

module.exports = {
    obtenerElemento,
    completarCampo,
    hacerClic,
    abrirLogin,
    iniciarSesion,
    esperarInventario,
    iniciarSesionValida,
    completarProducto,
    guardarProducto,
    obtenerTexto,
    esperarTexto,
    buscarProducto,
    limpiarBusqueda,
    obtenerFilaProducto,
    seleccionarEditar,
    cancelarEdicion,
    eliminarProducto,
    campoEsValido,
    cerrarSesion
}
