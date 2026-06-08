import { Transaction } from './Transaction';

export type  EdiarCriarModalDados={
  modo: 'editar' | 'criar';
  titulo: string;
  financa? : Transaction;
}
