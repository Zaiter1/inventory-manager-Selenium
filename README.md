## Autor

Estudiante: Miguel Angel Zaiter Balbuena
Matrícula: 2025-0928
Asignatura: Programación III
Institución: ITLA

Proyecto académico desarrollado para la asignatura Programación III del Instituto Tecnológico de las Américas (ITLA).

# Inventory Manager - Selenium WebDriver

Sistema de gestión de inventario con pruebas funcionales automatizadas utilizando Selenium WebDriver.

## Información académica

- **Estudiante:** Miguel Zaiter
- **Matrícula:** 2025-0928
- **Institución:** Instituto Tecnológico de las Américas (ITLA)
- **Asignatura:** Programación III
- **Actividad:** Tarea 4 - Pruebas automatizadas con Selenium

## Descripción del proyecto

Inventory Manager es una aplicación web que permite gestionar productos mediante operaciones CRUD, incluyendo autenticación de usuarios, registro, consulta, actualización y eliminación de productos.

El objetivo de este proyecto es implementar pruebas automatizadas que permitan verificar el cumplimiento de los criterios de aceptación y rechazo definidos en las historias de usuario.

Las pruebas fueron desarrolladas mediante código utilizando Selenium WebDriver, sin utilizar la extensión Selenium IDE.

## Tecnologías utilizadas

### Aplicación

- Node.js
- Express.js
- Express Session
- HTML5
- CSS3
- JavaScript
- JSON para almacenamiento de datos

### Automatización de pruebas

- Selenium WebDriver
- Mocha
- Chai
- Mochawesome
- Google Chrome

### Gestión del proyecto

- Git
- GitHub
- Git Flow
- Jira
- Visual Studio Code

## Requisitos previos

- Node.js (entorno probado con la versión 24.21.0).
- npm.
- Google Chrome instalado.
- Git, si se desea clonar el repositorio.
- Conexión a Internet para instalar las dependencias y obtener el controlador del navegador cuando sea necesario.

## Instalación

Clonar el repositorio:

```bash
git clone https://github.com/Zaiter1/inventory-manager-Selenium.git
```

Acceder a la carpeta del proyecto:

```bash
cd inventory-manager-Selenium
```

Instalar las dependencias:

```bash
npm ci
```

## Ejecutar la aplicación

```bash
npm start
```

Abrir en el navegador:

http://localhost:3000

### Credenciales de demostración

| Campo | Valor |
|---|---|
| Usuario | admin |
| Contraseña | Admin123 |

Estas credenciales son exclusivamente para fines académicos y de demostración.

## Ejecutar las pruebas automatizadas

Para ejecutar todas las pruebas:

```bash
npm test
```
Este comando realiza automáticamente las siguientes acciones:

1. Inicia el servidor de pruebas en el puerto 3001.
2. Prepara los datos temporales necesarios para cada escenario.
3. Abre Google Chrome mediante Selenium WebDriver.
4. Ejecuta las acciones correspondientes al caso de prueba.
5. Verifica los resultados mediante Chai.
6. Genera una captura de pantalla por escenario.
7. Cierra el navegador y detiene el servidor de pruebas.
8. Genera los reportes HTML y JSON mediante Mochawesome.

No es necesario iniciar manualmente la aplicación antes de ejecutar las pruebas.

Los datos utilizados durante las pruebas son independientes del archivo original productos.json.

## Historias de usuario en Jira

Las historias de usuario contienen sus respectivas descripciones, criterios de aceptación, criterios de rechazo y casos de prueba principales.

[Consultar todas las historias de usuario en Jira](https://itla-team-vslz5lyp.atlassian.net/issues/?filter=10001)

| Historia | Descripción | Jira |
|---|---|---|
| HU-01 | Inicio de sesión | [IMS-1](https://itla-team-vslz5lyp.atlassian.net/browse/IMS-1) |
| HU-02 | Registro de productos | [IMS-2](https://itla-team-vslz5lyp.atlassian.net/browse/IMS-2) |
| HU-03 | Consulta de productos | [IMS-3](https://itla-team-vslz5lyp.atlassian.net/browse/IMS-3) |
| HU-04 | Actualización de productos | [IMS-4](https://itla-team-vslz5lyp.atlassian.net/browse/IMS-4) |
| HU-05 | Eliminación de productos | [IMS-5](https://itla-team-vslz5lyp.atlassian.net/browse/IMS-5) |

## Casos de prueba principales


| Código | Historia | Escenario |
|---|---|---|
| CP01 | HU-01 | Inicio de sesión con credenciales válidas. |
| CP02 | HU-01 | Inicio de sesión con credenciales incorrectas. |
| CP03 | HU-01 | Rechazar contraseña de siete caracteres. |
| CP04 | HU-02 | Registrar producto con datos válidos. |
| CP05 | HU-02 | Rechazar producto con precio negativo. |
| CP06 | HU-02 | Registrar producto con precio mínimo y cantidad cero. |
| CP07 | HU-03 | Buscar producto existente. |
| CP08 | HU-03 | Buscar producto inexistente. |
| CP09 | HU-03 | Identificar productos con stock bajo. |
| CP10 | HU-04 | Actualizar producto con datos válidos. |
| CP11 | HU-04 | Rechazar actualización con cantidad negativa. |
| CP12 | HU-04 | Actualizar producto con precio mínimo y cantidad cero. |
| CP13 | HU-05 | Eliminar producto confirmando la operación. |
| CP14 | HU-05 | Cancelar eliminación y conservar el producto. |
| CP15 | HU-05 | Eliminar el último producto del inventario. |

Además de los 15 casos principales, se implementaron 27 escenarios complementarios para ampliar la cobertura de los criterios de aceptación y rechazo.

## Resultados de las pruebas

| Historia de usuario | Ejecutadas | Exitosas | Fallidas |
|---|---:|---:|---:|
| HU-01 - Inicio de sesión | 7 | 7 | 0 |
| HU-02 - Registro de productos | 9 | 9 | 0 |
| HU-03 - Consulta de productos | 9 | 9 | 0 |
| HU-04 - Actualización de productos | 11 | 11 | 0 |
| HU-05 - Eliminación de productos | 6 | 6 | 0 |
| **Total** | **42** | **42** | **0** |

- Porcentaje de éxito: 100 %.
- Casos principales: 15.
- Casos complementarios: 27.
- Capturas de pantalla generadas: 42.

Estos resultados corresponden a la ejecución completa realizada el 1 de diciembre de 2026.

## Reportes de ejecución

Los reportes se generan automáticamente mediante Mochawesome.

- [Reporte HTML](reports/Reporte-Selenium.html)
- [Reporte JSON](reports/Reporte-Selenium.json)

Para visualizar correctamente el reporte HTML, descargar o clonar el repositorio completo y abrir localmente el archivo:

`reports/Reporte-Selenium.html`

Es necesario conservar la carpeta reports/assets y la carpeta screenshots para visualizar correctamente los recursos y las evidencias del reporte.

## Evidencias de las pruebas

Las capturas de pantalla se almacenan automáticamente en la carpeta:

[screenshots](screenshots/)

Cada archivo se identifica mediante la historia de usuario, el código del escenario y el resultado de la prueba.

Ejemplos:

- HU01_CP01_PASS.png
- HU02_CP04_PASS.png
- HU03_CP07_PASS.png
- HU04_CP10_PASS.png
- HU05_CP13_PASS.png

### Ejemplo de aceptación

Registro de un producto con datos válidos:

![Registro exitoso](screenshots/HU02_CP04_PASS.png)

### Ejemplo de rechazo

Rechazo de un producto con nombre compuesto por espacios:

![Validación de producto](screenshots/HU02_CP04B_PASS.png)

## Estructura del proyecto

```text
inventory-manager-Selenium/
├── public/
│   ├── index.html
│   ├── login.html
│   ├── login.js
│   ├── script.js
│   └── style.css
├── tests/
│   ├── helpers/
│   │   ├── actions.js
│   │   ├── browser.js
│   │   └── server.js
│   ├── login.test.js
│   ├── registrar.test.js
│   ├── consultar.test.js
│   ├── actualizar.test.js
│   └── eliminar.test.js
├── reports/
│   ├── assets/
│   ├── Reporte-Selenium.html
│   └── Reporte-Selenium.json
├── screenshots/
├── index.js
├── productos.json
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```
## Metodología Git Flow

El proyecto utiliza las siguientes ramas:

- main: versión principal del proyecto.
- developer: integración de funcionalidades.
- qa: validación y pruebas.
- feature/login: implementación de la autenticación.
- feature/selenium-tests: implementación de las pruebas automatizadas.

El flujo de integración utilizado es:

```text
feature → developer → qa → main
```

## Video demostrativo

Pendiente de publicación.

