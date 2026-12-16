import React, { useState, useEffect, useMemo } from 'react';
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import {
  Trophy,
  ClipboardList,
  BookOpen,
  ShieldCheck,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  Lock,
  Search,
  Flag,
} from 'lucide-react';

// --- CONFIGURACIÓN DEL CLUB ---
const ADMIN_PIN = 'VE2027';

// Cancha Par 70 (vuelta de 9 hoyos repetida: 35 + 35)
const NINE_HOLE_PARS = [4, 4, 3, 5, 4, 3, 4, 4, 4];
const COURSE_PARS = [...NINE_HOLE_PARS, ...NINE_HOLE_PARS];
const TOTAL_PAR = COURSE_PARS.reduce((a, b) => a + b, 0); // 70

// Distribución de puntos Top 15
const POINTS_TABLE = [150, 120, 100, 85, 75, 65, 55, 45, 40, 35, 30, 25, 20, 15, 5];

const DIVISIONS = ['Varones', 'Seniors', 'Damas'] as const;
type Division = (typeof DIVISIONS)[number];

const MONTHS_2027 = [
  'Enero 2027',
  'Febrero 2027',
  'Marzo 2027',
  'Abril 2027',
  'Mayo 2027',
  'Junio 2027',
  'Julio 2027',
  'Agosto 2027',
  'Septiembre 2027',
  'Octubre 2027',
  'Noviembre 2027',
  'Diciembre 2027',
];

interface PlayerOption {
  name: string;
  division: Division;
}

const INITIAL_PLAYERS: PlayerOption[] = [
  // Varones (44)
  { name: 'Mateo Salcedo', division: 'Varones' },
  { name: 'Mateo Calgaro', division: 'Varones' },
  { name: 'Eduardo Costabal', division: 'Varones' },
  { name: 'Agustín Valenzuela', division: 'Varones' },
  { name: 'Jorge Valenzuela', division: 'Varones' },
  { name: 'Sebastian Urresti', division: 'Varones' },
  { name: 'Daniel Ruiz-Tagle', division: 'Varones' },
  { name: 'Mufid Kory', division: 'Varones' },
  { name: 'Francisco Varela', division: 'Varones' },
  { name: 'Francisco Guerra', division: 'Varones' },
  { name: 'Daniel Santamaría', division: 'Varones' },
  { name: 'Alejandro Guerra', division: 'Varones' },
  { name: 'Luis Guzmán', division: 'Varones' },
  { name: 'Gonzalo Pérez Cotapos', division: 'Varones' },
  { name: 'Tomás Cartagena', division: 'Varones' },
  { name: 'Ignacio Montes', division: 'Varones' },
  { name: 'Matias Larraguibel', division: 'Varones' },
  { name: 'José M. Del Pedregal', division: 'Varones' },
  { name: 'Giovanni Ugolini', division: 'Varones' },
  { name: 'Gabriel Domke', division: 'Varones' },
  { name: 'Jingchen Qiu Meng', division: 'Varones' },
  { name: 'Fernando Cuevas', division: 'Varones' },
  { name: 'Benjamín Solar', division: 'Varones' },
  { name: 'Pablo Rado', division: 'Varones' },
  { name: 'Ignacio Yuseff', division: 'Varones' },
  { name: 'Cristián Montes', division: 'Varones' },
  { name: 'Jaechul Jang', division: 'Varones' },
  { name: 'Alejandro Leay', division: 'Varones' },
  { name: 'Jorge Soldavini', division: 'Varones' },
  { name: 'Rodrigo Heredia', division: 'Varones' },
  { name: 'Andrés Vizcarrondo', division: 'Varones' },
  { name: 'Jinghan Qiu Meng', division: 'Varones' },
  { name: 'Felix Lecumberri', division: 'Varones' },
  { name: 'Mario Campos', division: 'Varones' },
  { name: 'Jorge Isla', division: 'Varones' },
  { name: 'Fernando Higuera', division: 'Varones' },
  { name: 'Matías Troncoso', division: 'Varones' },
  { name: 'Sebastian Bórquez', division: 'Varones' },
  { name: 'Tomás Troncoso', division: 'Varones' },
  { name: 'Martin Mihovilovich', division: 'Varones' },
  { name: 'Augusto Vetancourt', division: 'Varones' },
  { name: 'Nicolás Thomas', division: 'Varones' },
  { name: 'Jonku Shim', division: 'Varones' },
  { name: 'Joaquín Rodriguez', division: 'Varones' },
  // Seniors (43)
  { name: 'Patricio De Beer', division: 'Seniors' },
  { name: 'Marcelo Cibié', division: 'Seniors' },
  { name: 'Patricio Aguilera', division: 'Seniors' },
  { name: 'Álvaro Cuadra', division: 'Seniors' },
  { name: 'Francisco Pizarro', division: 'Seniors' },
  { name: 'Ricardo Susaeta', division: 'Seniors' },
  { name: 'Diego Frederick', division: 'Seniors' },
  { name: 'Carlos Molina', division: 'Seniors' },
  { name: 'Christian Montes', division: 'Seniors' },
  { name: 'Pablo Alemparte', division: 'Seniors' },
  { name: 'Pedro Burgos', division: 'Seniors' },
  { name: 'Damir Sancevic', division: 'Seniors' },
  { name: 'Thomas Borgstedt', division: 'Seniors' },
  { name: 'Eugenio Correa', division: 'Seniors' },
  { name: 'Ramón Carrasco', division: 'Seniors' },
  { name: 'Juan Pablo Brusadeli', division: 'Seniors' },
  { name: 'Jaime Duboy', division: 'Seniors' },
  { name: 'Marcelo Larraguibel', division: 'Seniors' },
  { name: 'Juan Jorquera', division: 'Seniors' },
  { name: 'Andrés Troncoso', division: 'Seniors' },
  { name: 'Jaime Gonzalez', division: 'Seniors' },
  { name: 'Javier Binetti', division: 'Seniors' },
  { name: 'Jorge Acuña', division: 'Seniors' },
  { name: 'Gabriel Calgaro', division: 'Seniors' },
  { name: 'Carlos Fernandez', division: 'Seniors' },
  { name: 'Walter Meza', division: 'Seniors' },
  { name: 'Cristián Cobo', division: 'Seniors' },
  { name: 'Frank Ruseler', division: 'Seniors' },
  { name: 'Miguel Matta', division: 'Seniors' },
  { name: 'Alejandro Menanteaux', division: 'Seniors' },
  { name: 'William Urquhart', division: 'Seniors' },
  { name: 'Guillermo Cruces', division: 'Seniors' },
  { name: 'Marco Antonio Pinichet', division: 'Seniors' },
  { name: 'Juan Carlos Barres', division: 'Seniors' },
  { name: 'David Benavente', division: 'Seniors' },
  { name: 'Jorge Ihnen', division: 'Seniors' },
  { name: 'James Corthorn', division: 'Seniors' },
  { name: 'Mario Queirolo', division: 'Seniors' },
  { name: 'Javier Durruti', division: 'Seniors' },
  { name: 'Felipe Sulivan', division: 'Seniors' },
  { name: 'Adrian Armando', division: 'Seniors' },
  { name: 'John Currie', division: 'Seniors' },
  { name: 'Marcos Thomas', division: 'Seniors' },
  // Damas (18)
  { name: 'Carolina Barros', division: 'Damas' },
  { name: 'María Elena Coo', division: 'Damas' },
  { name: 'Elina Aranda', division: 'Damas' },
  { name: 'María Luisa Valdés', division: 'Damas' },
  { name: 'Ángela Lebert', division: 'Damas' },
  { name: 'Mónica Gutiérrez', division: 'Damas' },
  { name: 'Greta Bottinelli', division: 'Damas' },
  { name: 'Rahnee Yu', division: 'Damas' },
  { name: 'Carmen Werner', division: 'Damas' },
  { name: 'Carola Labán', division: 'Damas' },
  { name: 'Paulina Valenzuela', division: 'Damas' },
  { name: 'Begoña Silveros', division: 'Damas' },
  { name: 'Anita Niemann', division: 'Damas' },
  { name: 'Carola Quiroz', division: 'Damas' },
  { name: 'María Teresa Silva', division: 'Damas' },
  { name: 'Ana María Yanes', division: 'Damas' },
  { name: 'Vesna Lolic', division: 'Damas' },
  { name: 'Ana Isabella Ríos', division: 'Damas' },
];

interface Scorecard {
  id: string;
  playerName: string;
  division: Division;
  month: string;
  date: string;
  scores: number[];
  frontNine: number;
  backNine: number;
  grossTotal: number;
  toPar: number;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<'scorecard' | 'leaderboard' | 'rules' | 'admin'>('leaderboard');
  const [scorecards, setScorecards] = useState<Scorecard[]>([]);
  const [loading, setLoading] = useState(true);

  // Estado del formulario de tarjeta
  const [playerName, setPlayerName] = useState('');
  const [division, setDivision] = useState<Division>('Varones A');
  const [month, setMonth] = useState(MONTHS_2027[0]);
  const [scores, setScores] = useState<number[]>([...COURSE_PARS]);
  const [submitting, setSubmitting] = useState(false);
  const [savedMessage, setSavedMessage] = useState('');

  // Filtros del Ranking
  const [filterMonth, setFilterMonth] = useState<string>('ALL');
  const [filterDivision, setFilterDivision] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  // Estado Admin
  const [pinInput, setPinInput] = useState('');
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
  const [pinError, setPinError] = useState('');

  // Escucha en tiempo real de Firebase
  useEffect(() => {
    const q = query(collection(db, 'scorecards'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const data: Scorecard[] = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Scorecard, 'id'>),
        }));
        setScorecards(data);
        setLoading(false);
      },
      (err) => {
        console.error('Error leyendo Firestore:', err);
        setLoading(false);
      }
    );
    return () => unsubscribe();
  }, []);

  const frontNine = scores.slice(0, 9).reduce((a, b) => a + b, 0);
  const backNine = scores.slice(9, 18).reduce((a, b) => a + b, 0);
  const grossTotal = frontNine + backNine;
  const toPar = grossTotal - TOTAL_PAR;

  const updateHole = (index: number, delta: number) => {
    setScores((prev) => {
      const next = [...prev];
      next[index] = Math.max(1, Math.min(12, next[index] + delta));
      return next;
    });
  };

  const handleSelectPresetPlayer = (selectedName: string) => {
    setPlayerName(selectedName);
    const found = INITIAL_PLAYERS.find((p) => p.name === selectedName);
    if (found) setDivision(found.division);
  };

  const handleSaveCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!playerName.trim()) return;

    setSubmitting(true);
    try {
      await addDoc(collection(db, 'scorecards'), {
        playerName: playerName.trim(),
        division,
        month,
        date: new Date().toLocaleDateString('es-CL'),
        scores,
        frontNine,
        backNine,
        grossTotal,
        toPar,
        createdAt: serverTimestamp(),
      });
      setSavedMessage('¡Tarjeta guardada en el Ranking!');
      setScores([...COURSE_PARS]);
      setTimeout(() => {
        setSavedMessage('');
        setActiveTab('leaderboard');
      }, 1500);
    } catch (error) {
      console.error('Error guardando tarjeta:', error);
      alert('No se pudo guardar la tarjeta. Revisa la conexión con Firebase.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCard = async (id: string) => {
    if (!window.confirm('¿Seguro que quieres eliminar esta tarjeta?')) return;
    try {
      await deleteDoc(doc(db, 'scorecards', id));
    } catch (error) {
      console.error('Error eliminando tarjeta:', error);
      alert('No se pudo eliminar. Revisa las reglas de Firestore.');
    }
  };

  const handleUnlockAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim().toUpperCase() === ADMIN_PIN) {
      setIsAdminUnlocked(true);
      setPinError('');
    } else {
      setPinError('PIN incorrecto');
    }
  };

  // Cálculo del Ranking (Mejor tarjeta por jugador en el filtro seleccionado)
  const leaderboard = useMemo(() => {
    const filtered = scorecards.filter((c) => {
      const matchMonth = filterMonth === 'ALL' || c.month === filterMonth;
      const matchDiv = filterDivision === 'ALL' || c.division === filterDivision;
      const matchSearch = c.playerName.toLowerCase().includes(searchTerm.toLowerCase());
      return matchMonth && matchDiv && matchSearch;
    });

    // Agrupar por jugador tomando su mejor score Gross
    const bestByPlayer = new Map<string, Scorecard>();
    filtered.forEach((card) => {
      const key = card.playerName.toLowerCase();
      const existing = bestByPlayer.get(key);
      if (!existing || card.grossTotal < existing.grossTotal) {
        bestByPlayer.set(key, card);
      }
    });

    const sorted = Array.from(bestByPlayer.values()).sort((a, b) => a.grossTotal - b.grossTotal);

    return sorted.map((card, idx) => ({
      ...card,
      position: idx + 1,
      points: idx < POINTS_TABLE.length ? POINTS_TABLE[idx] : 0,
    }));
  }, [scorecards, filterMonth, filterDivision, searchTerm]);

  const formatToPar = (val: number) => {
    if (val === 0) return 'E';
    return val > 0 ? `+${val}` : `${val}`;
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-24 font-sans">
      {/* Header */}
      <header className="bg-emerald-900 text-white px-4 py-4 shadow-md sticky top-0 z-20">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-widest text-emerald-300 font-semibold">
              Temporada 2027 • Par 70
            </p>
            <h1 className="text-lg font-bold leading-tight">Club de Golf Valle Escondido</h1>
          </div>
          <div className="bg-emerald-800 p-2 rounded-full">
            <Flag className="w-5 h-5 text-emerald-200" />
          </div>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 pt-4">
        {/* PESTAÑA 1: RANKING EN VIVO */}
        {activeTab === 'leaderboard' && (
          <div className="space-y-4">
            <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-200 space-y-2.5">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="Buscar jugador..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={filterMonth}
                  onChange={(e) => setFilterMonth(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium"
                >
                  <option value="ALL">Todos los meses</option>
                  {MONTHS_2027.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
                <select
                  value={filterDivision}
                  onChange={(e) => setFilterDivision(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium"
                >
                  <option value="ALL">Todas las categorías</option>
                  {DIVISIONS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {loading ? (
              <div className="text-center py-12 text-slate-500 text-sm">Cargando ranking...</div>
            ) : leaderboard.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 text-center border border-slate-200">
                <Trophy className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <p className="font-semibold text-slate-700">Aún no hay tarjetas registradas</p>
                <p className="text-xs text-slate-500 mt-1">
                  Toca en "Tarjeta" abajo para subir el primer resultado.
                </p>
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="grid grid-cols-12 bg-slate-100 px-3 py-2 text-[11px] font-bold text-slate-500 uppercase">
                  <div className="col-span-2">Pos</div>
                  <div className="col-span-5">Jugador</div>
                  <div className="col-span-2 text-center">Gross</div>
                  <div className="col-span-3 text-right">Pts</div>
                </div>
                <div className="divide-y divide-slate-100">
                  {leaderboard.map((row) => (
                    <div key={row.id} className="grid grid-cols-12 items-center px-3 py-3 text-sm">
                      <div className="col-span-2 font-bold text-emerald-800">#{row.position}</div>
                      <div className="col-span-5">
                        <p className="font-semibold text-slate-900 leading-tight">{row.playerName}</p>
                        <p className="text-[11px] text-slate-500">{row.division}</p>
                      </div>
                      <div className="col-span-2 text-center">
                        <span className="font-bold text-slate-900">{row.grossTotal}</span>
                        <span className="block text-[11px] text-slate-500">
                          ({formatToPar(row.toPar)})
                        </span>
                      </div>
                      <div className="col-span-3 text-right">
                        <span className="inline-block bg-emerald-50 text-emerald-800 font-bold px-2.5 py-1 rounded-full text-xs">
                          {row.points} pts
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* PESTAÑA 2: INGRESAR TARJETA */}
        {activeTab === 'scorecard' && (
          <form onSubmit={handleSaveCard} className="space-y-4">
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 space-y-3">
              <h2 className="font-bold text-base text-emerald-950">Datos de la Vuelta</h2>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Jugador</label>
                <input
                  list="club-players"
                  required
                  value={playerName}
                  onChange={(e) => handleSelectPresetPlayer(e.target.value)}
                  placeholder="Escribe o elige tu nombre..."
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
                <datalist id="club-players">
                  {INITIAL_PLAYERS.map((p) => (
                    <option key={p.name} value={p.name} />
                  ))}
                </datalist>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Categoría</label>
                  <select
                    value={division}
                    onChange={(e) => setDivision(e.target.value as Division)}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  >
                    {DIVISIONS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Mes</label>
                  <select
                    value={month}
                    onChange={(e) => setMonth(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  >
                    {MONTHS_2027.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Resumen en vivo */}
            <div className="bg-emerald-900 text-white p-4 rounded-2xl flex items-center justify-between shadow-sm">
              <div>
                <p className="text-xs text-emerald-200">Ida: {frontNine} • Vuelta: {backNine}</p>
                <p className="text-xl font-bold">Total Gross: {grossTotal}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-emerald-200">Vs Par 70</p>
                <p className="text-2xl font-extrabold">{formatToPar(toPar)}</p>
              </div>
            </div>

            {/* Hoyos 1 al 18 */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 divide-y divide-slate-100 overflow-hidden">
              {scores.map((score, idx) => (
                <div key={idx} className="flex items-center justify-between px-4 py-2.5">
                  <div>
                    <span className="font-bold text-slate-900 text-sm">Hoyo {idx + 1}</span>
                    <span className="ml-2 text-xs text-slate-500">Par {COURSE_PARS[idx]}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => updateHole(idx, -1)}
                      className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center active:bg-slate-200"
                    >
                      <Minus className="w-4 h-4 text-slate-700" />
                    </button>
                    <span className="w-7 text-center font-bold text-base">{score}</span>
                    <button
                      type="button"
                      onClick={() => updateHole(idx, 1)}
                      className="w-9 h-9 rounded-full bg-emerald-100 flex items-center justify-center active:bg-emerald-200"
                    >
                      <Plus className="w-4 h-4 text-emerald-800" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {savedMessage && (
              <div className="bg-emerald-100 text-emerald-900 px-4 py-3 rounded-xl flex items-center gap-2 text-sm font-semibold">
                <CheckCircle2 className="w-5 h-5" />
                {savedMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-3.5 rounded-2xl shadow-md transition disabled:opacity-50"
            >
              {submitting ? 'Guardando...' : 'Enviar Tarjeta Oficial'}
            </button>
          </form>
        )}

        {/* PESTAÑA 3: REGLAMENTO */}
        {activeTab === 'rules' && (
          <div className="space-y-4">
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 space-y-3">
              <h2 className="font-bold text-lg text-emerald-950">Reglamento Ranking 2027</h2>
              <ul className="text-sm text-slate-700 space-y-2 list-disc pl-5">
                <li><strong>Modalidad:</strong> Medal Play Gross a 18 hoyos (Par 70, dos vueltas de 9 hoyos).</li>
                <li><strong>Ranking Mensual:</strong> Se considera la mejor tarjeta Gross entregada por cada socio en el mes.</li>
                <li><strong>Puntaje Top 15:</strong> Los 15 mejores jugadores suman puntos para el ranking anual.</li>
              </ul>
            </div>

            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
              <h3 className="font-bold text-sm text-emerald-950 mb-3">Tabla de Puntajes (Top 15)</h3>
              <div className="grid grid-cols-3 gap-2 text-xs">
                {POINTS_TABLE.map((pts, i) => (
                  <div
                    key={i}
                    className="flex justify-between bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-100"
                  >
                    <span className="font-semibold text-slate-600">#{i + 1}</span>
                    <span className="font-bold text-emerald-800">{pts} pts</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* PESTAÑA 4: ADMIN */}
        {activeTab === 'admin' && (
          <div className="space-y-4">
            {!isAdminUnlocked ? (
              <form
                onSubmit={handleUnlockAdmin}
                className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4 text-center"
              >
                <Lock className="w-10 h-10 text-emerald-800 mx-auto" />
                <div>
                  <h2 className="font-bold text-lg">Panel de Capitanía</h2>
                  <p className="text-xs text-slate-500">Ingresa el PIN para administrar tarjetas</p>
                </div>
                <input
                  type="password"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="PIN de Administrador"
                  className="w-full text-center tracking-widest px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
                {pinError && <p className="text-xs text-red-600 font-semibold">{pinError}</p>}
                <button
                  type="submit"
                  className="w-full bg-emerald-800 text-white font-bold py-3 rounded-xl"
                >
                  Desbloquear
                </button>
              </form>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-bold text-base">Todas las Tarjetas ({scorecards.length})</h2>
                  <button
                    onClick={() => setIsAdminUnlocked(false)}
                    className="text-xs text-slate-500 underline"
                  >
                    Bloquear
                  </button>
                </div>

                {scorecards.map((card) => (
                  <div
                    key={card.id}
                    className="bg-white p-3.5 rounded-2xl shadow-sm border border-slate-200 flex items-center justify-between"
                  >
                    <div>
                      <p className="font-bold text-sm text-slate-900">{card.playerName}</p>
                      <p className="text-xs text-slate-500">
                        {card.month} • {card.division} • Gross {card.grossTotal} ({formatToPar(card.toPar)})
                      </p>
                    </div>
                    <button
                      onClick={() => handleDeleteCard(card.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-xl"
                      title="Eliminar tarjeta"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Navegación inferior fija (Mobile-First) */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-2 py-2 z-30">
        <div className="max-w-lg mx-auto grid grid-cols-4 gap-1">
          <button
            onClick={() => setActiveTab('leaderboard')}
            className={`flex flex-col items-center py-1.5 rounded-xl text-xs font-semibold ${
              activeTab === 'leaderboard' ? 'text-emerald-800 bg-emerald-50' : 'text-slate-500'
            }`}
          >
            <Trophy className="w-5 h-5 mb-0.5" />
            Ranking
          </button>
          <button
            onClick={() => setActiveTab('scorecard')}
            className={`flex flex-col items-center py-1.5 rounded-xl text-xs font-semibold ${
              activeTab === 'scorecard' ? 'text-emerald-800 bg-emerald-50' : 'text-slate-500'
            }`}
          >
            <ClipboardList className="w-5 h-5 mb-0.5" />
            Tarjeta
          </button>
          <button
            onClick={() => setActiveTab('rules')}
            className={`flex flex-col items-center py-1.5 rounded-xl text-xs font-semibold ${
              activeTab === 'rules' ? 'text-emerald-800 bg-emerald-50' : 'text-slate-500'
            }`}
          >
            <BookOpen className="w-5 h-5 mb-0.5" />
            Reglas
          </button>
          <button
            onClick={() => setActiveTab('admin')}
            className={`flex flex-col items-center py-1.5 rounded-xl text-xs font-semibold ${
              activeTab === 'admin' ? 'text-emerald-800 bg-emerald-50' : 'text-slate-500'
            }`}
          >
            <ShieldCheck className="w-5 h-5 mb-0.5" />
            Admin
          </button>
        </div>
      </nav>
    </div>
  );
}