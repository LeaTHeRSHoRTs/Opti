describe("Struct", () => {
    it("should have basic types", () => {
        expect(Struct.String).toBeDefined();
        expect(Struct.String).toBeDefined();
        expect(Struct.Number).toBeDefined();
        expect(Struct.BigInt).toBeDefined();
        expect(Struct.Boolean).toBeDefined();
        expect(Struct.Symbol).toBeDefined();
        expect(Struct.Object).toBeDefined();
        expect(Struct.Function).toBeDefined();
        expect(Struct.Array).toBeDefined();
        expect(Struct.Null).toBeDefined();
        expect(Struct.Undefined).toBeDefined();
        expect(Struct.Unknown).toBeDefined(); 
    });

    describe("equals", () => {
        it("should work as expected for simple data types", () => {
            expect(Struct.equals(Struct.String, Struct.String)).toBeTruthy();
        });
    });
});