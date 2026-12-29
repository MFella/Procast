import { LoggedUser } from "../_typings/auth/auth.typings";

export class TypeUtil {

    static isLoggedUser(value: any): value is LoggedUser {
        return 'id' in value && 'username' in value && 'email' in value && 'role' in value;
    }
}
