# Guion del presentador para cada diapositiva (por data-label). «▸» marca dónde se avanza un paso.
G = {
'Portada': [
 "Hoy vamos a hablar de los dispositivos de entrada y salida.",
 "La idea central de esta primera parte cabe en dos palabras que ven aquí: <b>bloque</b> y <b>carácter</b>. Todo lo que conecte a un computador cae, más o menos, en una de esas dos familias."],
'Dos categorías': [
 "Partimos de todos los dispositivos de E/S, y lo primero que hacemos es partirlos en dos grupos.",
 "▸ A la izquierda, los <b>dispositivos de bloque</b>: como se ve, la información está organizada en una cuadrícula de bloques.",
 "▸ A la derecha, los <b>dispositivos de carácter</b>: aquí no hay cuadrícula, solo un flujo de caracteres que pasa y pasa.",
 "Fíjense en el contraste visual, porque es justo la diferencia conceptual: estructura contra flujo."],
'Bloques con dirección': [
 "Veamos los dispositivos de bloque de cerca. Así como se ve, la información se guarda en bloques, y todos tienen <b>el mismo tamaño</b>: el recuadro naranja recorre cada uno y siempre calza. En este ejemplo, 512 bytes.",
 "▸ Y además, cada bloque tiene su propia <b>dirección</b>: el 0, el 1, el 2… hasta el 15. Esa dirección es lo que nos permite pedir un bloque concreto."],
'Acceso independiente': [
 "Esta es la propiedad esencial de un dispositivo de bloque.",
 "Miren el cabezal naranja: salta directamente al bloque que necesita, sin pasar por los de en medio. A veces lee, en azul, a veces escribe, y el bloque queda marcado en naranja.",
 "Lo importante es que cada bloque se lee o se escribe de forma <b>independiente</b>: tocar el bloque 13 no obliga a tocar el 12 ni el 14."],
'Ejemplos: bloque': [
 "¿Qué dispositivos son de bloque? Los que ya conocen.",
 "El <b>disco duro</b>: el plato gira y se ilumina el sector que pasa bajo la cabeza. El <b>CD-ROM</b>: el láser lee un sector y salta de pista. Y la <b>memoria USB</b>: no gira nada, pero igual está organizada en celdas que se acceden por separado.",
 "En los tres casos, como ven, la información está partida en bloques con dirección."],
'El otro tipo': [
 "Ahora el otro tipo: el <b>dispositivo de carácter</b>.",
 "Fíjense en lo que pasa: los bloques se deshacen, los bordes desaparecen y sus caracteres salen volando para formar un solo flujo que corre.",
 "Esa es la imagen que quiero que se lleven: aquí ya no hay estructura de bloques, solo caracteres uno detrás de otro."],
'Un flujo de caracteres': [
 "Un dispositivo de carácter trabaja con un flujo.",
 "Como se ve, del dispositivo hacia el proceso van saliendo caracteres sueltos, uno tras otro: el dispositivo <b>envía</b>.",
 "▸ Y también puede ir en el otro sentido: el dispositivo <b>acepta</b> caracteres que le manda el proceso.",
 "En ningún momento hay bloques; no importa la estructura, solo el orden en que pasan."],
'Sin dirección ni búsqueda': [
 "Esto tiene una consecuencia importante. El flujo pasa por esta ventana, el «ahora». Lo que ya pasó se desvanece; lo que viene todavía no ha llegado.",
 "▸ Entonces, ¿puedo pedir el carácter de la dirección 42? No: <b>no hay direcciones</b>.",
 "▸ ¿Y saltar 30 caracteres hacia adelante? Tampoco: <b>no hay operación de búsqueda</b>.",
 "Solo podemos tomar lo que va pasando, en orden."],
'Ejemplos: carácter': [
 "¿Qué dispositivos son de carácter?",
 "La <b>impresora</b>, que como ven va imprimiendo carácter por carácter. La <b>interfaz de red</b>, donde los bits van y vienen por el cable. Y el <b>ratón</b>: cada movimiento sale como un carácter, aquí representado con flechas.",
 "▸ Y en general, casi todo lo que no se parece a un disco se puede considerar un dispositivo de carácter."],
'Interrupciones': [
 "Pasamos a otro tema: las <b>interrupciones</b>. Es el mecanismo con el que un dispositivo le avisa al sistema que ya terminó lo que le pidieron."],
'En el hardware': [
 "Primero veamos las piezas en el hardware, porque las vamos a usar en las próximas diapositivas.",
 "Como se ve, a la izquierda están los dispositivos: disco, teclado, impresora. Cada uno está conectado a una línea del bus: IRQ0, IRQ1, IRQ2, IRQ3.",
 "Todas esas líneas llegan al <b>controlador de interrupciones</b>, que está en la tarjeta principal, y este a su vez está conectado a la CPU."],
'Termina y produce una interrupción': [
 "Aquí tenemos el disco trabajando: la barra muestra el trabajo que se le asignó. Cuando se llena, terminó.",
 "▸ En ese momento produce una <b>interrupción</b>: ese pulso naranja que sale por el cable.",
 "Pero fíjense en el interruptor del medio: lo controla el SO. Si las interrupciones están <b>habilitadas</b>, el pulso pasa. Voy a hacer clic para deshabilitarlas… y ahora, como ven, el pulso se queda en el interruptor y no llega.",
 "Por eso decimos: el dispositivo produce la interrupción, <i>suponiendo que el SO las haya habilitado</i>."],
'Una señal en su línea': [
 "¿Cómo produce la interrupción en el hardware?",
 "Cada dispositivo tiene una línea del bus asignada. La del disco, como se ve en azul, es la IRQ 2.",
 "▸ Para avisar, el disco <b>impone una señal</b> en esa línea: miren cómo la señal naranja recorre el cable desde el disco hasta el controlador."],
'El controlador decide': [
 "La señal llega al controlador de interrupciones.",
 "Como ven, el pin IRQ2 se enciende: el controlador <b>detecta</b> la señal y sabe que viene de la línea 2.",
 "▸ Después <b>decide</b> qué hacer —eso es lo que representan los puntos que parpadean— y en este caso le avisa a la CPU: «¡interrupción 2!»."],
'Módulo de E/S': [
 "Ahora vamos a abrir la caja del <b>módulo de E/S</b>, la pieza que está entre el computador y el periférico, y a ver de qué partes se compone."],
'Interfaz interna': [
 "Este es el esquema completo: a la izquierda la CPU y la memoria con el bus de sistema; en el centro, el módulo de E/S; a la derecha, el periférico.",
 "Dentro del módulo hay tres partes. Empecemos por la azul: la <b>interfaz interna</b>. Es la que habla con el resto del computador, y es normalizada.",
 "▸ Como se ve, los paquetes viajan por el bus de sistema y llegan al <b>banco de registros</b>: datos, estado y control. Así es como la CPU accede al módulo."],
'Interfaz externa': [
 "Ahora la parte verde: la <b>interfaz externa</b>.",
 "A diferencia de la interna, esta es <b>específica para el periférico</b> que controla. Miren cómo, cuando cambia el periférico —impresora, teclado, disco—, cambia también el puerto."],
'Interconexión normalizada': [
 "Ahora, aunque la interfaz externa sea específica, la conexión con el periférico normalmente usa un <b>sistema de interconexión normalizado</b>.",
 "Así como se ve, el cable se enchufa en el puerto, y ese cable sigue una norma: USB, SATA, PCIe, SCSI… Gracias a eso, distintos fabricantes pueden conectarse entre sí."],
'La lógica': [
 "En el centro está la tercera parte: la <b>lógica</b>, el engrane naranja.",
 "Es lo que <b>gestiona el módulo</b>. Fíjense en las líneas punteadas: la lógica da órdenes tanto a los registros de la interfaz interna como al puerto de la interfaz externa."],
'El paso de información': [
 "Y la tarea principal de esa lógica es pasar la información de un lado al otro.",
 "Como se ve, los datos salen del registro de datos, pasan por la lógica, salen por el puerto y llegan al periférico: de la interfaz <b>interna</b> a la <b>externa</b>.",
 "▸ Y también en sentido contrario: lo que llega del periférico pasa por la lógica hasta los registros."],
'Dos sistemas de interconexión': [
 "Esto nos lleva a una idea general: en un computador hay <b>dos tipos de interconexión</b>.",
 "▸ Adentro, en azul, el <b>bus del sistema</b>: conecta el procesador, la memoria y el sistema de E/S. Miren cómo los datos circulan entre ellos.",
 "▸ Afuera, en verde, los <b>buses de E/S</b>, o sistemas de interconexión de E/S: conectan el sistema de E/S con los distintos periféricos."],
'Controladores de dispositivos': [
 "Último tema: los <b>controladores de dispositivos</b>, la parte de software que sabe cómo manejar cada dispositivo en particular."],
'Funciones del controlador': [
 "Miren la pila de la izquierda: arriba el software independiente del dispositivo, en el medio el controlador, abajo el dispositivo.",
 "La función más evidente es esta: el software de arriba manda una solicitud abstracta, como «leer bloque 7». El controlador la recibe, se encarga de que el dispositivo la cumpla, y la respuesta sube de vuelta.",
 "Pero tiene más funciones: ▸ <b>administrar la energía</b>, por ejemplo poner el dispositivo en reposo; ▸ <b>registrar los sucesos</b> en un registro, como ven en estas líneas; ▸ y <b>asignar los valores iniciales</b> al dispositivo cuando arranca."],
'La sucesión de comandos': [
 "Para controlar un dispositivo hay que enviarle una serie de comandos, y el controlador es el que decide <b>cuáles y en qué orden</b>.",
 "Así como se ve, para la tarea «leer bloque 7» arma esta sucesión: encender el motor, mover el brazo, esperar el sector, leer, entregar los datos. Y los envía uno por uno al disco.",
 "▸ Ahora cambiamos la tarea a «escribir bloque 2». Fíjense en los comandos en naranja: son los que cambiaron. La sucesión <b>depende de la tarea</b>."],
'Ejemplo: Gracias': [
 "Para cerrar, juntemos todo en un ejemplo: alguien escribe en el teclado.",
 "Cada tecla sale del teclado como un código. Miren cómo viaja: produce una interrupción en la IRQ 1, el controlador de interrupciones la detecta y avisa a la CPU, y el <b>controlador del teclado</b> convierte el código en una letra. Después el SO se la pasa al programa y aparece en la pantalla.",
 "Y como ven, lo que esta persona estaba escribiendo era… <b>Gracias</b>."],
}
