---
title: Context Architecture vs. context engineering vs. harness engineering
description: Cómo se relacionan context engineering, harness engineering y Context Architecture en un repositorio. Una migración muestra qué ve el agente, cómo recibe feedback y qué decisiones puede verificar el equipo.
eyebrow: Comparación
definition: Context engineering selecciona y mantiene la información disponible para el modelo. Harness engineering diseña el entorno en el que un agente actúa y recibe feedback. Context Architecture estructura el repositorio para que las personas y los agentes puedan encontrar sus reglas y comprobar que se cumplen.
---

Un equipo puede estar aplicando Context Architecture sin conocer el nombre. Si su repositorio
cumple [la regla y los nueve principios](/es), ya la aplica, independientemente del agente que
use o de que llame harness engineering a ese trabajo.

## Cómo se relacionan las tres prácticas

Un mismo archivo puede servir a las tres. Pensemos en un `AGENTS.md` que indica dónde están
los tests de un módulo y cómo ejecutarlos.

| Práctica | Pregunta | Ejemplo |
| --- | --- | --- |
| Context engineering | ¿Qué información necesita el modelo en este paso? | Cargar las instrucciones del módulo cuando el agente empieza a trabajar en él. |
| Harness engineering | ¿Cómo puede el agente usar esa información y corregir un error? | Permitirle ejecutar el comando y leer el error antes de proponer un cambio. |
| Context Architecture | ¿Qué afirma el repositorio y qué falla si deja de ser cierto? | Comprobar que la ruta documentada existe y que el comando sigue ejecutando los tests indicados. |

::diagram-layers
::

El uso de estos términos varía entre equipos. [Anthropic (septiembre de 2025)](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents)
incluye en context engineering la búsqueda de información a medida que se necesita y el resumen de
pasos anteriores. [OpenAI (febrero de 2026)](https://openai.com/index/harness-engineering/) incluye
en harness engineering la organización del código por dominio, las restricciones entre módulos y
la verificación de la documentación. [Birgitta Böckeler (abril de 2026)](https://martinfowler.com/articles/harness-engineering.html)
describe guías que orientan al agente y sensores que le dan feedback. La estructura del repositorio
y sus tests pueden cumplir ambas funciones.

## Cómo retirar una dependencia

Supongamos que un equipo está eliminando una librería de i18n por etapas. Los componentes nuevos
deben usar texto plano. Cientos de componentes existentes todavía importan la librería. Si el
agente toma como referencia el componente de al lado, puede copiar el import aunque el equipo
ya haya actualizado las instrucciones.

**Context engineering.** Al abrir un componente, el agente recibe la decisión de migrar y un
ejemplo cercano que ya usa el patrón nuevo. El ejemplo le muestra cómo hacer el cambio.

**Harness engineering.** Después de la edición se ejecuta lint. Si el agente agrega un import
prohibido, recibe el archivo, la línea y un ejemplo de cómo reemplazarlo. Puede corregir el
cambio en la misma sesión.

**Context Architecture.** El equipo deja explícita la regla de migración en el repositorio.
Por ejemplo, un check de CI puede comparar los imports del PR con los de la versión base. Para
verificar el check hacen falta dos casos. Un import antiguo que sigue intacto debe pasar. Un
import nuevo en un archivo que ya usa la librería debe fallar. Una lista de archivos exentos
dejaría pasar el segundo caso.

La misma regla de lint puede darle feedback al agente y hacer cumplir la decisión del equipo.
Importa precisar el alcance. Un check de imports directos todavía permite agregar una llamada
a través de un import existente. Si el equipo quiere impedir todo uso nuevo, también tiene
que verificar esas llamadas.

## Qué cubre el harness actual

Elige una afirmación de la que dependa el equipo. Introduce un cambio que la contradiga e
identifica qué falla. Después revisa quién puede desactivar esa verificación.

En el ejemplo de la migración, elimina el paso de lint de CI en una rama de prueba. ¿Puede el
mismo PR agregar el import y pasar sin autorización? El principio 09 aplica la regla a los propios
checks. El repositorio define quién puede autorizar un cambio en ellos. La protección de la rama
y las revisiones obligatorias pueden hacer cumplir esa decisión.

Si el harness ya cubre ambos casos, el equipo puede conservar esos mecanismos. La
[guía de implementación](/es/guia) explica cómo auditar el resto del repositorio. Al cambiar
de agente, las decisiones del equipo deberían seguir vigentes aunque cambie la forma en que
cada agente recibe feedback.

## Qué mide un reporte de readiness

Un reporte de readiness puede inventariar herramientas y detectar referencias rotas. Conviene
revisar qué demuestra cada resultado. Encontrar una configuración de lint, ejecutarla en un PR
y bloquear un cambio sin autorización en esa configuración son tres garantías distintas.
Un reporte puede verificar cualquiera de ellas si pone a prueba el fallo correspondiente.

## Trabajos relacionados

- **Ford, Parsons y Kua (2017).** Las fitness functions evalúan una propiedad concreta de una
  arquitectura. Un ejemplo es un check de dependencias entre dominios.
- **Birgitta Böckeler (mayo de 2026).** [Maintainability sensors for coding agents](https://www.martinfowler.com/articles/sensors-for-coding-agents.html)
  explora cómo reciben los agentes feedback sobre mantenibilidad y regresiones.
- El [glosario](/es/glosario) recoge otros usos del término context architecture y define las
  prácticas relacionadas tal como se usan en esta especificación.
