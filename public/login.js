// Miguel Zaiter - 2025-0928

const formLogin = document.getElementById('formLogin')
const usuario = document.getElementById('usuario')
const contrasena = document.getElementById('contrasena')
const mensajeLogin = document.getElementById('mensajeLogin')

// Iniciar sesion
formLogin.addEventListener('submit', async (e) => {
    e.preventDefault()

    mensajeLogin.textContent = ''

    try {
        const respuesta = await fetch('/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                usuario: usuario.value.trim(),
                contrasena: contrasena.value
            })
        })

        const datos = await respuesta.json()

        if (!respuesta.ok) {
            throw new Error(datos.mensaje)
        }

        // Redirigir al inventario
        window.location.href = '/'

    } catch (error) {
        mensajeLogin.textContent = error.message
    }
})