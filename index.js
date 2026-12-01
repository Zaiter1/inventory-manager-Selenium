// Miguel Zaiter - 2025-0928
const express = require('express')
const fs = require('fs')
const path = require('path')
const session = require('express-session')
const crypto = require('crypto')

const app = express()
const PORT = process.env.PORT || 3000

app.use(express.json())

// Configuracion de las sesiones
app.use(session({
    secret: process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex'),
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        maxAge: 60 * 60 * 1000
    }
}))

// Credenciales de demostracion para las pruebas
const usuarioValido = 'admin'
const contrasenaValida = 'Admin123'

// POST - Iniciar sesion
app.post('/login', (req, res) => {
    const { usuario, contrasena } = req.body

    if (
        typeof usuario !== 'string' ||
        typeof contrasena !== 'string' ||
        usuario.trim() === '' ||
        usuario.length > 30 ||
        contrasena.length < 8 ||
        contrasena.length > 30
    ) {
        return res.status(400).json({
            mensaje: 'Datos de inicio de sesion invalidos'
        })
    }

    if (
        usuario !== usuarioValido ||
        contrasena !== contrasenaValida
    ) {
        return res.status(401).json({
            mensaje: 'Usuario o contraseña incorrectos'
        })
    }

    req.session.regenerate(error => {
        if (error) {
            return res.status(500).json({
                mensaje: 'Error al iniciar sesion'
            })
        }

        req.session.usuario = usuario

        req.session.save(error => {
            if (error) {
                return res.status(500).json({
                    mensaje: 'Error al guardar la sesion'
                })
            }

            res.json({
                mensaje: 'Inicio de sesion correcto'
            })
        })
    })
})

// POST - Cerrar sesion
app.post('/logout', (req, res) => {
    req.session.destroy(error => {
        if (error) {
            return res.status(500).json({
                mensaje: 'Error al cerrar sesion'
            })
        }

        res.clearCookie('connect.sid')

        res.json({
            mensaje: 'Sesion cerrada correctamente'
        })
    })
})

// Proteger las rutas del inventario
app.use('/productos', (req, res, next) => {
    if (!req.session.usuario) {
        return res.status(401).json({
            mensaje: 'Debes iniciar sesion'
        })
    }

    next()
})

// Proteger la pagina principal
app.get(['/', '/index.html'], (req, res) => {
    if (!req.session.usuario) {
        return res.redirect('/login.html')
    }

    res.sendFile(path.join(__dirname, 'public', 'index.html'))
})

// Archivos estaticos
app.use(express.static(path.join(__dirname, 'public')))

const dataPath = process.env.DATA_PATH || path.join(__dirname, 'productos.json')

// Validacion de los datos de productos
function validarProducto(nombre, precio, cantidad) {
    return (
        typeof nombre === 'string' &&
        nombre.trim() !== '' &&
        typeof precio === 'number' &&
        Number.isFinite(precio) &&
        precio >= 0.01 &&
        Number.isInteger(cantidad) &&
        cantidad >= 0
    )
}

const productos = JSON.parse(fs.readFileSync(dataPath, 'utf8'))

// GET - Consultar todos los productos
app.get('/productos', (req, res) => {
    res.json(productos)
})

// GET - Consultar un producto por ID
app.get('/productos/:id', (req, res) => {
    const id = Number(req.params.id)
    const producto = productos.find(p => p.id === id)

    if (!producto) {
        return res.status(404).json({
            mensaje: 'Producto no encontrado'
        })
    }

    res.json(producto)
})


// POST - Registrar un producto
app.post('/productos', (req, res) => {
    const { nombre, precio, cantidad } = req.body

    if (!validarProducto(nombre, precio, cantidad)) {
    return res.status(400).json({
        mensaje: 'Datos del producto invalidos'
    })}

    const nuevoProducto = {
        id: Date.now(),
        nombre,
        precio,
        cantidad
    }

    productos.push(nuevoProducto)

    fs.writeFileSync(dataPath, JSON.stringify(productos, null, 2))

    res.status(201).json(nuevoProducto)
})

// PUT - Actualizar un producto
app.put('/productos/:id', (req, res) => {
    const id = Number(req.params.id)
    const producto = productos.find(p => p.id === id)

    if (!producto) {
        return res.status(404).json({
            mensaje: 'Producto no encontrado'
        })
    }

    const { nombre, precio, cantidad } = req.body

    if (!validarProducto(nombre, precio, cantidad)) {
    return res.status(400).json({
        mensaje: 'Datos del producto invalidos'
    }) }

    producto.nombre = nombre
    producto.precio = precio
    producto.cantidad = cantidad

    fs.writeFileSync(dataPath, JSON.stringify(productos, null, 2))

    res.status(200).json(producto)
})

// DELETE - Eliminar un producto
app.delete('/productos/:id', (req, res) => {
    const id = Number(req.params.id)
    const index = productos.findIndex(p => p.id === id)

    if (index === -1) {
        return res.status(404).json({
            mensaje: 'Producto no encontrado'
        })
    }

    productos.splice(index, 1)

    fs.writeFileSync(dataPath, JSON.stringify(productos, null, 2))

    res.status(200).json({
        mensaje: 'Producto eliminado correctamente'
    })
})

app.listen(PORT, () => {
    console.log(`Servidor ejecutándose en http://localhost:${PORT}`)
})