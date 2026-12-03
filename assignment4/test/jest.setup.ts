jest.mock("../src/config/firebaseConfig", () => ({
    auth: {
        verifyIdToken: jest.fn(),
        getUser: jest.fn(),
        getUserByEmail: jest.fn(),
        setCustomUserClaims: jest.fn(),
    },
    db: {},
}));

afterEach(() => {
    jest.clearAllMocks();
});
