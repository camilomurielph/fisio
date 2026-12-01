export type ExerciseCategory =
  | 'movilidad'
  | 'fortalecimiento'
  | 'estiramientos'
  | 'automasaje';

export interface Exercise {
  number: number;
  title: string;
  category: ExerciseCategory;
  sets: number | null;
  reps: string;
  repsCount: number;
  holdSeconds: number | null;
  holdLabel: string | null;
  instructions: string;
  videoSrc: string;
}

export const CATEGORY_META: Record<
  ExerciseCategory,
  {
    label: string;
    shortLabel: string;
    description: string;
    badgeClass: string;
    accentColor: string;
    range: string;
  }
> = {
  movilidad: {
    label: 'Movilidad',
    shortLabel: 'Movilidad',
    description: 'Favorece el movimiento articular y prepara el cuerpo.',
    badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    accentColor: 'text-sky-400',
    range: 'Ejercicios 1 al 5',
  },
  fortalecimiento: {
    label: 'Fortalecimiento',
    shortLabel: 'Fuerza',
    description: 'Mejora la fuerza y el control muscular.',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    accentColor: 'text-amber-400',
    range: 'Ejercicios 6 al 9',
  },
  estiramientos: {
    label: 'Estiramientos',
    shortLabel: 'Estiramientos',
    description: 'Favorece la flexibilidad y disminuye la tensión muscular.',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    accentColor: 'text-emerald-400',
    range: 'Ejercicios 10 al 13',
  },
  automasaje: {
    label: 'Automasaje',
    shortLabel: 'Automasaje',
    description: 'Para trabajar suavemente las zonas de tensión muscular.',
    badgeClass: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
    accentColor: 'text-violet-400',
    range: 'Ejercicio 14',
  },
};

export const EXERCISES: Exercise[] = [
  {
    number: 1,
    title: 'RdM de la flexión del cuello',
    category: 'movilidad',
    sets: 2,
    reps: '10 Repeticiones',
    repsCount: 10,
    holdSeconds: null,
    holdLabel: null,
    instructions:
      'Siéntese derecho en una silla, mirando al frente.\nLentamente mire hacia abajo a su regazo, moviendo sólo la cabeza, no el cuerpo.\nVuelva a la posición inicial y repita.',
    videoSrc: '/videos/ex-01.mp4',
  },
  {
    number: 2,
    title: 'Rango activo de movimiento - extensión cervical en silla',
    category: 'movilidad',
    sets: 2,
    reps: '10 Repeticiones',
    repsCount: 10,
    holdSeconds: null,
    holdLabel: null,
    instructions:
      'Siéntese al borde de una silla formando un ángulo recto con sus piernas. Dirija la mirada hacia arriba, asegurándose de mover sólo la cabeza y el cuerpo. Regrese a la posición inicial, relaje los músculos y repita el movimiento.',
    videoSrc: '/videos/ex-02.mp4',
  },
  {
    number: 3,
    title: 'Rotación cervical sentado',
    category: 'movilidad',
    sets: 2,
    reps: '10 Repeticiones',
    repsCount: 10,
    holdSeconds: null,
    holdLabel: null,
    instructions:
      'Siéntese con el cuello y los hombros relajados. Gire la cabeza hacia un lado y mire por encima del hombro. Regrese lentamente al centro y luego, continúe girando la cabeza hacia el otro lado. Vuelva lentamente a la posición inicial.\n\nEste ejercicio activa el sistema vestibular/órganos del equilibrio en el oído y mejora el equilibrio. Mover la cabeza relaja el cuello y los hombros y mantiene la amplitud de movimiento del cuello.',
    videoSrc: '/videos/ex-03.mp4',
  },
  {
    number: 4,
    title: 'Flexión lateral del cuello',
    category: 'movilidad',
    sets: 2,
    reps: '10 Repeticiones',
    repsCount: 10,
    holdSeconds: null,
    holdLabel: null,
    instructions:
      'Sentado.\n\nIncline la cabeza hacia un hombro hasta sentir el estiramiento en el lado contrario. Mantenga un momento y repita hacia el otro lado.',
    videoSrc: '/videos/ex-04.mp4',
  },
  {
    number: 5,
    title: 'Rotación de hombro',
    category: 'movilidad',
    sets: 2,
    reps: '10 Repeticiones',
    repsCount: 10,
    holdSeconds: null,
    holdLabel: null,
    instructions:
      'Haga movimientos rotatorios con el hombro. Mantenga la espalda recta y la cara mirando al frente durante todo el ejercicio.',
    videoSrc: '/videos/ex-05.mp4',
  },
  {
    number: 6,
    title: 'Fuerza isométrica del cuello en decúbito supino: todas las direcciones',
    category: 'fortalecimiento',
    sets: null,
    reps: '10 Repeticiones',
    repsCount: 10,
    holdSeconds: 10,
    holdLabel: '10s por repetición',
    instructions:
      'Túmbese boca arriba con las rodillas dobladas y los pies apoyados en el suelo.\nUtilice una almohada debajo de la cabeza, si fuera necesario.\nColoque una mano a un lado de su cabeza a la vez que empuja su mano contra la cabeza y su cabeza contra su mano.\nMantenga la posición un momento y luego relaje.\nRepita hacia el lado opuesto usando la mano del lado opuesto.\nMantenga la posición un momento y luego relaje.\nLuego, coloque su mano en la frente empujando su cabeza, y la cabeza contra su mano.\nMantenga la posición un momento y luego relaje.\nFinalmente, coloque los brazos a los lados y presione con la parte posterior de la cabeza el suelo o la almohada.\nMantenga la posición un momento y luego relaje.',
    videoSrc: '/videos/ex-06.mp4',
  },
  {
    number: 7,
    title: 'Escápula en "T" con banda de resistencia',
    category: 'fortalecimiento',
    sets: null,
    reps: '10 Repeticiones',
    repsCount: 10,
    holdSeconds: 10,
    holdLabel: '10s por repetición',
    instructions:
      'Sostenga una banda de resistencia y separe las manos a la anchura de los hombros para generar tensión. Extienda los brazos hacia los lados para formar una "T". Mantenga los omóplatos hacia atrás y abajo. Regrese a la posición inicial y repita con movimientos controlados.',
    videoSrc: '/videos/ex-07.mp4',
  },
  {
    number: 8,
    title: 'Escápula en "Y" con banda de resistencia',
    category: 'fortalecimiento',
    sets: null,
    reps: '10 Repeticiones',
    repsCount: 10,
    holdSeconds: 10,
    holdLabel: '10s por repetición',
    instructions:
      'Sostenga una banda de resistencia y separe las manos a la anchura de los hombros para generar tensión. Comience colocando las manos a la altura de la cintura y levante los brazos hacia los lados para formar una "Y". Mantenga los omóplatos hacia atrás y abajo. Regrese a la posición inicial y repita el ejercicio con movimientos controlados.',
    videoSrc: '/videos/ex-08.mp4',
  },
  {
    number: 9,
    title: 'Retracción de la escápula resistida sentado',
    category: 'fortalecimiento',
    sets: null,
    reps: '10 Repeticiones',
    repsCount: 10,
    holdSeconds: 10,
    holdLabel: '10s por repetición',
    instructions:
      'Siéntese derecho en una superficie firme.\nNo se incline hacia detrás en ningún descanso de apoyo.\nMantenga una postura recta durante todo el ejercicio.\nSostenga una banda de resistencia tensada en su mano más débil.\nApoye su brazo no afectado en su regazo.\nRealice un pequeño movimiento para llevar los omóplatos hacia detrás y hacia abajo.\nTire lentamente de la banda hacia usted manteniendo el codo cerca de su cuerpo.\nLuego deje que la banda retroceda lentamente mientras lleva el brazo hacia adelante otra vez.\nAsegúrese de que el omóplato se mantenga hacia detrás y hacia abajo durante todo el ejercicio.',
    videoSrc: '/videos/ex-09.mp4',
  },
  {
    number: 10,
    title: 'Auto-estiramiento cervical en rotación',
    category: 'estiramientos',
    sets: null,
    reps: '2 Repeticiones',
    repsCount: 2,
    holdSeconds: 20,
    holdLabel: '20s por repetición',
    instructions:
      'Siéntese de manera erguida en una silla. Para mejorar la rotación, coloque su mano alrededor de la parte posterior de su cuello presionando la zona con el dedo corazón. Gire la cabeza hacia el lado contrario al que ejerce la presión. Continue girando la cabeza sin dejar de presionar alrededor de las articulaciones del cuello.',
    videoSrc: '/videos/ex-10.mp4',
  },
  {
    number: 11,
    title: 'Estiramiento de la flexión del cuello',
    category: 'estiramientos',
    sets: null,
    reps: '2 Repeticiones',
    repsCount: 2,
    holdSeconds: 20,
    holdLabel: '20s por repetición',
    instructions:
      'Siéntese derecho en una silla.\nManteniendo la espalda recta, mire hacia su regazo, dejando caer la barbilla al pecho.\nPonga ambas manos detrás de su cabeza y suavemente aplique un poco de presión para empujar la barbilla hacia el pecho.\nDebería sentir un estiramiento en el cuello y espalda.\nMantenga esta posición.',
    videoSrc: '/videos/ex-11.mp4',
  },
  {
    number: 12,
    title: 'Estiramiento de elevador de la escápula',
    category: 'estiramientos',
    sets: null,
    reps: '2 Repeticiones',
    repsCount: 2,
    holdSeconds: 20,
    holdLabel: '20s por repetición',
    instructions:
      'Empiece en posición sentada.\nPonga la mano del lado que quiera estirar detrás de su espalda.\nTome la mano opuesta y tire de su cabeza hacia adelante y hacia el lado opuesto, hasta que sienta un estiramiento desde la base del cráneo hacia abajo en el omóplato.\nMantenga este estiramiento.',
    videoSrc: '/videos/ex-12.mp4',
  },
  {
    number: 13,
    title: 'Estiramiento del cervical lateral en flexión',
    category: 'estiramientos',
    sets: null,
    reps: '2 Repeticiones',
    repsCount: 2,
    holdSeconds: 20,
    holdLabel: '20s por repetición',
    instructions:
      'Incline suavemente la cabeza hacia un lado hasta que sienta un estiramiento en el lado opuesto. Si es cómodo para usted, aplique una presión suave en el lado de la cabeza con una mano para aumentar el estiramiento. Repita el procedimiento en el lado opuesto.',
    videoSrc: '/videos/ex-13.mp4',
  },
  {
    number: 14,
    title: 'Auto masaje de punto gatillo en trapecio superior',
    category: 'automasaje',
    sets: null,
    reps: '3 Repeticiones',
    repsCount: 3,
    holdSeconds: 30,
    holdLabel: '30s mantenimiento',
    instructions:
      'Siéntese derecho mirando directamente al frente.\nLleve su mano contraria al lado en el que quiere trabajar.\nAgarre los músculos que van desde el lado de su cuello hasta la parte superior de su hombro entre el pulgar y sus dedos.\nExprimiendo y levantando los tejidos, trabaje a lo largo de la longitud de los músculos.\nCuando sienta un punto sensible, levante y sostenga esta área, luego incline su cabeza hacia el hombro opuesto.\nAsegúrese de que su mirada permanezca hacia delante.',
    videoSrc: '/videos/ex-14.mp4',
  },
];

export const MOBILITY_EXERCISES = EXERCISES.filter(
  (e) => e.category === 'movilidad'
);

export const STRETCHING_EXERCISES = EXERCISES.filter(
  (e) => e.category === 'estiramientos'
);
