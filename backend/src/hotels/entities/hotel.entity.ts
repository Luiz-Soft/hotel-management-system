export class Hotel {
    constructor(
        public readonly id: string,
        public name: string,
        public city: string,
        public country: string,
        public stars: number,
    ) {}
}