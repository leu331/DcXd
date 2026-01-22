export class RandomNumber {
    private value: string

    toString() {
        return this.value
    }

    toValue() {
        return this.value
    }

    constructor(value?: string, min = 1, max = 999) {
        if (!value) {
            value = this.generateRandomNumber(min, max).toString()

            while (value.length < 3) {
                value = '0' + value
            }
        }

        this.value = value
    }

    public generateRandomNumber(min: number, max: number): number {
        return Math.floor(Math.random() * (max - min + 1)) + min
    }
}