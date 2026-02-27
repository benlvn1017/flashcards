from flask import Flask, jsonify
from flask_restx import Api,Resource
from config import DevConfig
from flask_cors import CORS
import csv
import os
import re

app=Flask(__name__)
app.config.from_object(DevConfig)
CORS(app)
api=Api(app,doc='/docs')
basedir = os.path.abspath(os.path.dirname(__file__))
flashcardFolder = os.path.join(basedir, 'static/flashcardCsvs')

flashcardModels = [
        {"name": "Solubility Rules", "csv": "solubilityRules.csv"},
        {"name": "First generation pokemon", "csv": "pokemon.csv"},
        {"name": "Polyatomic Ions", "csv": "polyatomicIons.csv"},
        {"name": "World Nations", "csv": "nations.csv"},
        {"name": "Así Se Dice 1 Ch1", "csv": "asiSeDice1Ch1.csv"},
        {"name": "Así Se Dice 1 Ch2", "csv": "asiSeDice1Ch2.csv"},
        {"name": "Así Se Dice 1 Ch3", "csv": "asiSeDice1Ch3.csv"},
        {"name": "Así Se Dice 1 Ch4", "csv": "asiSeDice1Ch4.csv"},
        {"name": "Así Se Dice 1 Ch5", "csv": "asiSeDice1Ch5.csv"},
        {"name": "Así Se Dice 1 Ch6", "csv": "asiSeDice1Ch6.csv"},
        {"name": "Así Se Dice 1 Ch7", "csv": "asiSeDice1Ch7.csv"},
        {"name": "Así Se Dice 1 Ch8", "csv": "asiSeDice1Ch8.csv"},
        {"name": "Así Se Dice 1 Ch9", "csv": "asiSeDice1Ch9.csv"},
]

@api.route('/flashcard')
class FlashcardsResource(Resource):
    def get(self):
        return jsonify([model['name'] for model in flashcardModels])

@api.route('/flashcard/<int:id>')
class FlashcardResource(Resource):
    def get(self, id):
        with open(os.path.join(flashcardFolder, flashcardModels[id]['csv'])) as flashcardCsv:
            csv_reader = csv.reader(flashcardCsv, delimiter='\t')
            header = next(csv_reader)
            flashcardCsv.seek(0)
            allData = [{k: v for k, v in row.items()} for row in csv.DictReader(flashcardCsv, skipinitialspace=True, delimiter='\t')]
            print(allData[0])
            imagePattern = re.compile('^<img src=".+" \\/>$')
            columnData = [{"columnName": colName, "isAnswerable": len(imagePattern.findall(allData[0][colName])) == 0} for colName in header]
            return jsonify({"columnData": columnData, "flashcardData": allData})

        

if __name__ == '__main__':
    app.run()