const prompt = require('prompt-sync')({sigint: true}); // "sigint" en true permite interrumpir la entrada apretando Ctrl+C
const dayjs = require("dayjs"); // Librería para manejar fechas

let errorMessage = ""; // Si se produjo algún error, aqui se guarda el mensaje del error a mostrar

// Diccionario con los mensajes de error
const errorMessages = {
    1: "\nERROR: ¡Por favor, ingrese un número válido entre 1 y 4!.\n",
    2: "\nERROR: No hay tareas disponibles para mostrar.\n",
    3: "\nERROR: La tarea que intentas ver no existe.\n",
    4: "\nERROR: No existe ninguna tarea con ese estado.\n",
    5: "\nERROR: No se encontró ninguna tarea que contenga ese título.\n",
    6: "\nERROR: El formato de fecha es incorrecto, sólo se acepta DD/MM/YYYY.\n"
}

// Función para verificar si es un número
const isNumber = (value) => {
    const num = Number(value); // Intenta convertir el valor a número
    return Number.isInteger(num); // Devuelve true si es un número entero, false si no lo es
}

// Función para verificar formato de fecha
const isValidDate = (dateStr) => {
    // Verificar formato exacto DD/MM/YYYY
    return dayjs(dateStr, "DD/MM/YYYY", true).isValid();
}

// Función para mostrar un mensaje de error
const showError = (message) => {
    if (message !== "")
    {
        console.log("--------------------------------------------------" + message + "--------------------------------------------------");
    }
}

const obtenerDificultad = (difficulty) => {
    switch(difficulty)
    {
        case 1:
            return "★☆☆";
        case 2:
            return "★★☆";
        case 3:
            return "★★★";
        default:
            return "ERROR";
    }
}

const obtenerEstado = (status) => {
    switch(status.toUpperCase())
    {
        case 'P':
            return "Pendiente";
        case 'E':
            return "En curso";
        case 'T':
            return "Terminada";
        case 'C':
            return "Cancelada";
        default:
            return "ERROR";
    }
}

const filtrarTareasPorTitulo = (tareas, title) => {
    return tareas.filter(t => t.title.toLowerCase().includes(title.toLowerCase()));
}

const buscarTarea = (tareas) => 
{
    if (tareas.length === 0)
    {
        errorMessage = errorMessages[2];
        showMainMenu();
        return;
    }
    console.clear(); // Limpiar consola
    console.log("Introduce el título de una Tarea para buscarla:");
    const title = prompt("> ");
    const resultado = filtrarTareasPorTitulo(tareas, title);
    
    // No se encontró ninguna tarea con el título deseado
    if (resultado.length === 0)
    {
        errorMessage = errorMessages[5];
        showMainMenu();
        return;
    }

    console.log("\nEstas son las tareas relacionadas:\n");
    resultado.forEach((t, i) => {
        console.log(` [${i + 1}] ${t.title}`);
    });

    console.log("\n¿Deseas ver los detalles de alguna?");
    console.log("Introduce el número para verla o 0 (cero) para volver.");
    const task = prompt("> ");

    if (!isNumber(task))
    {
        errorMessage = errorMessages[3];
        showMainMenu();
        return;
    }
    const taskParsed = Number(task);

    // Volver al menú principal en caso de que no se haya encontrado una tarea filtrada
    if (taskParsed === 0) // Volver al menú principal
    {
        errorMessage = "";
        showMainMenu();
        return;
    }
    else if (matches.length === 0 && taskParsed !== 1)
    {
        errorMessage = errorMessages[4];
        showMainMenu();
        return;
    }

    const tarea = obtenerTareaPorIndice(filtered, taskParsed);
    if (!tarea)
    {
        menuPrincipal();
        return;
    }
    console.clear(); // Limpiar consola
    verTarea(tarea); // Mostrar detalles de la tarea elegida
    errorMessage = "";
}

const verTarea = (tarea) => {
    const difficulty = obtenerDificultad(Number(tarea.difficulty));
    const status = obtenerEstado(tarea.status);

    console.log("Esta es la tarea que elegiste:\n");
    console.log(`  ${tarea.title}\n`);
    console.log(`  ${tarea.description}\n`);
    console.log(`  Estado: ${status}`);
    console.log(`  Dificultad: ${difficulty}`);
    console.log(`  Vencimiento: ${tarea.expiration}`);
    console.log(`  Creación: ${tarea.creation}\n`);

    console.log("Si deseas editarla, presiona E, o presiona 0 (cero) para volver.");
    const menu = prompt("> ");

    if (!isNumber(menu))
    {
        if (menu.toUpperCase() === 'E')
        {
            console.clear(); // Limpiar consola
            console.log(`Estás editando la tarea ${tarea.title}.\n`);
            console.log("- Si deseas mantener los valores de un atributo, simplemente déjalo en blanco.");
            console.log("- Si deseas dejar en blanco un atributo, escribe un espacio.\n\n");

            const description = prompt("1. Ingresa la descripción: ");
            const status = prompt("2. Estado ([P]endiente / [E]n curso / [T]erminada / [C]ancelada): ");
            const difficulty = prompt("3. Dificultad ([1] / [2] / [3]):");
            const expiration = prompt("4. Vencimiento: ");

            // Si el formato de la fecha no cumple con la condición DD/MM/YYYY no se modificará la tarea.
            if (!isValidDate(expiration))
            {
                errorMessage = errorMessages[6];
                showMainMenu();
                return;
            }

            tarea.description = description
            tarea.status = status
            tarea.difficulty = difficulty
            tarea.expiration = expiration

            console.log("\n¡Datos guardados!\n");
            prompt("Presiona ENTER para continuar...");

            errorMessage = "";
            showMainMenu();
        }
        else
        {
            errorMessage = errorMessages[1];
            showMainMenu();
        }
        return;
    }
    const menuParsed = Number(menu); // Número de opción del menú parseado a entero

    if (menuParsed === 0) // Volver al menú principal
    {
        errorMessage = "";
        showMainMenu();
    }
}

const obtenerTareaPorIndice = (tareas, indice) => 
{
    if (indice < 1 || indice > tareas.length) return null;
    return tareas[indice - 1];
}

const verTareas = (tareas) => {
    if (tareas.length === 0)
    {
        errorMessage = errorMessages[2];
        showMainMenu();
        return;
    }
    console.clear(); // Limpiar consola

    console.log("¿Qué tarea deseas ver?\n");
    console.log("[1] Todas");
    console.log("[2] Pendientes");
    console.log("[3] En curso");
    console.log("[4] Terminadas");
    console.log("[5] Canceladas");
    console.log("[0] Volver\n");
    const menu = prompt("> ");

    if (!isNumber(menu))
    {
        errorMessage = errorMessages[1];
        showMainMenu();
        return;
    }
    const menuParsed = Number(menu); // Número de opción del menú parseado a entero
    
    console.clear(); // Limpiar consola
    console.log(`Estas son todas tus tareas ${menuParsed === 2 ? "pendientes" : menuParsed === 3 ? "en curso" : menuParsed === 4 ? "terminadas" : ""}:\n`);
    
    let filtered = [];
    switch(menuParsed)
    {
        case 1: filtered = tareas; break;
        case 2: filtered = tareas.filter(t => t.status.toUpperCase() === 'P'); break;
        case 3: filtered = tareas.filter(t => t.status.toUpperCase() === 'E'); break;
        case 4: filtered = tareas.filter(t => t.status.toUpperCase() === 'T'); break;
        case 5: filtered = tareas.filter(t => t.status.toUpperCase() === 'C'); break;
        case 0: break;
    }

    // Volver al menú principal en caso de que no se haya encontrado una tarea filtrada
    if (menuParsed === 0) // Volver al menú principal
    {
        errorMessage = "";
        showMainMenu();
        return;
    }
    else if (filtered.length === 0 && menuParsed !== 1)
    {
        errorMessage = errorMessages[4];
        showMainMenu();
        return;
    }

    // Mostrar las tareas filtradas
    filtered.forEach((task, i) => {
        console.log(` [${i + 1}] ${task.title}`);
    });

    console.log("\n¿Deseas ver los detalles de alguna?");
    console.log("Introduce el número para verla o 0 (cero) para volver.");
    const task = prompt("> ");

    if (!isNumber(task))
    {
        errorMessage = errorMessages[3];
        showMainMenu();
        return;
    }
    const taskParsed = Number(task);

    if (taskParsed === 0) // Volver al menú principal
    {
        errorMessage = "";
        showMainMenu();
        return;
    }
    
    const tarea = obtenerTareaPorIndice(filtered, taskParsed);
    if (!tarea)
    {
        menuPrincipal();
        return;
    }
    console.clear(); // Limpiar consola
    verTarea(tarea); // Mostrar detalles de la tarea elegida
    errorMessage = "";
}

const crearTarea = (tareas, datos, fecha) => 
{
    const nuevaTarea = { ...datos, creation: fecha, lastEdition: formatted };
    return [...tareas, nuevaTarea].sort((a, b) => a.title.localeCompare(b.title));
};

const agregarTarea = (tareas) => 
{
    console.clear();
    console.log("Estás creando una nueva tarea.\n");
    const datos = 
    {
        title: prompt("Título: "),
        description: prompt("Descripción: "),
        status: prompt("Estado: "),
        difficulty: prompt("Dificultad: "),
        expiration: prompt("Vencimiento: "),
    };
    console.log("Presiona ENTER para continuar...");
    const enter = prompt("");
    menuPrincipal();
    const fecha = dayjs().format("DD/MM/YYYY");

    return crearTarea(tareas, datos, fecha);
};

const menuPrincipal = () =>
{
    const tareas = [];

    console.clear()
    showError(errorMessage); // Mostrar mensaje de error

    console.log("¡¡ Bienvenido !!");
    console.log("Elija una de estas opciones");
    console.log("1. Crear tarea.");
    console.log("2. Ver tareas.");
    console.log("3. Buscar tarea.");
    console.log("0. Salir.");
    const opcion = prompt("> ");

    if (!isNumber(menu))
    {
        errorMessage = errorMessages[1];
        showMainMenu();
        return;
    }
    const opcionParseada = Number(opcion);

    switch(opcionParseada)
    {
        case 1:
        {
            tareas = agregarTarea(tareas);
            break;
        }
        case 2:
        {
            verTareas(tareas);
            break;
        }
        case 3:
        {
            buscarTarea(tareas);
            break;
        }
        case 0:
        {
            break;
        }
        default:
        {
            errorMessage = errorMessages[1];
            showMainMenu();
            break;
        }
    }
}
menuPrincipal();