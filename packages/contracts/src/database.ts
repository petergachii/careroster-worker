/**
 * Database types, generated from the live CareRoster schema (`public`) with
 * `supabase gen types`. Never edit `generated/database.types.ts` by hand:
 * regenerate it (see docs/CONTRACTS.md) and CI fails if it drifts from the
 * `careroster` repository's migrations.
 */
import type { Database } from "./generated/database.types";
import { Constants } from "./generated/database.types";

export type { Database, Json } from "./generated/database.types";
export { Constants };

type PublicSchema = Database["public"];

/** Row type of a public table, e.g. `Row<"shifts">`. */
export type Row<T extends keyof PublicSchema["Tables"]> = PublicSchema["Tables"][T]["Row"];
/** A public enum's union type, e.g. `Enum<"assignment_status">`. */
export type Enum<T extends keyof PublicSchema["Enums"]> = PublicSchema["Enums"][T];
/** Arguments of a public database function. */
export type RpcArgs<T extends keyof PublicSchema["Functions"]> = PublicSchema["Functions"][T]["Args"];
/** Return type of a public database function. */
export type RpcReturns<T extends keyof PublicSchema["Functions"]> = PublicSchema["Functions"][T]["Returns"];
