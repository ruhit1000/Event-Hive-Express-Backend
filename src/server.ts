import express, {
  type Application,
  type Request,
  type Response,
} from "express";
const app: Application = express();
const port = 8000;

app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "This is the root route",
    author: "Ruhit Paul",
  });
});

app.listen(port, () => {
  console.log(`The express server is running on the port: ${port}`);
});
