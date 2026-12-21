import { pool } from "./nodePG/dbConnection.js";
async function insertAreas() {
    const areaId = '9e167277-82ac-4007-bdf5-be1d1883e5e6';
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        for (let index = 2; index <= 10; index++) {
            await client.query(`INSERT INTO machines (name, area_id) VALUES ($1, $2)`, [`Riu ${index}`, areaId]);
        }
        await client.query('COMMIT');
        console.log('All machines inserted successfully');
    }
    catch (e) {
        await client.query('ROLLBACK');
        console.error('Insert failed, rolled back:', e);
    }
    finally {
        client.release();
        await pool.end();
    }
}
const DESCRIPTION_OPTIONS = [
    'Armar tejido',
    'Hilos flojos',
    'Hilos crudos',
    'Falla de navajas (no corta, hilos delgados o hilos gruesos)',
    'Se enredó malla',
    'Hilos enredados en rodillo',
    'Meter y/o subir hilos',
    'Revienta hilos',
    'Refil enredado',
    'Cambio de agujas',
    'Ajustes de rollo (Se aflojó, recorrer o centrar rollo)',
    'Se viste máquina',
    'Ajustes de cabezal (Mover aros, cruces, altura de agujas o amortiguadores)',
    'Ajuste de polea de tensión',
    'Reventó resorte de agujas',
    'No se atiende máquina por tener otra prioridad',
    'Salió rollo',
    'Cambio de rollo',
    'Rollo sin bandera',
    'Grumos',
    'Defecto en rollo (Golpeado o mal embobinado)',
    'Falla externa (Sin energía eléctrica o aire comprimido)',
    'Paro por mantenimiento (anotar falla y refacciones usadas)',
];
async function insertDowntimeCauses() {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        for (const description of DESCRIPTION_OPTIONS) {
            await client.query(`INSERT INTO downtime_causes (description) VALUES ($1)`, [description]);
        }
        await client.query('COMMIT');
        console.log('All downtime causes added');
    }
    catch (e) {
        await client.query('ROLLBACK');
        console.error('Insert failed, rolled back:', e);
    }
    finally {
        client.release();
        await pool.end();
    }
}
insertDowntimeCauses();
